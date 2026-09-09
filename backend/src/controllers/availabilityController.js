import pool from '../config/db.js'
import { computeStayAvailability, computeStayCalendar } from '../services/availabilityService.js'
import {
  validateAvailabilityQuery,
  validateCalendarRangeQuery,
  validateOverrideDateParam,
  validateOverrideInput,
} from '../utils/availabilityValidators.js'

function parseId(rawId) {
  const id = Number.parseInt(rawId, 10)
  return Number.isInteger(id) && id > 0 ? id : null
}

// ---------------------------------------------------------------------------
// Public
// ---------------------------------------------------------------------------

// GET /api/availability?stayId=&checkIn=&checkOut=
export async function getPublicAvailability(req, res, next) {
  try {
    const { errors, data } = validateAvailabilityQuery(req.query)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    const [stayRows] = await pool.query(
      'SELECT id, inventory_enabled, total_units FROM stays WHERE id = ? AND is_active = 1 LIMIT 1',
      [data.stayId],
    )
    if (!stayRows[0]) {
      return res.status(404).json({ success: false, message: 'Stay not found.' })
    }

    const result = await computeStayAvailability(pool, {
      stay: stayRows[0],
      checkIn: data.checkIn,
      checkOut: data.checkOut,
    })

    if (!result.inventoryManaged) {
      return res.json({
        success: true,
        data: {
          stayId: data.stayId,
          inventoryManaged: false,
          available: null,
          message: 'Please contact Diamond Hill Resort to confirm availability.',
        },
      })
    }

    return res.json({
      success: true,
      data: {
        stayId: data.stayId,
        inventoryManaged: true,
        available: result.available,
        minimumAvailableUnits: result.minimumAvailableUnits,
        nights: result.nights,
        dates: result.dates,
      },
    })
  } catch (error) {
    next(error)
  }
}

// GET /api/stays/:id/availability?from=&to=
export async function getPublicStayCalendar(req, res, next) {
  try {
    const stayId = parseId(req.params.id)
    if (!stayId) return res.status(404).json({ success: false, message: 'Stay not found.' })

    const { errors, data } = validateCalendarRangeQuery(req.query)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    const [stayRows] = await pool.query(
      'SELECT id, inventory_enabled, total_units FROM stays WHERE id = ? AND is_active = 1 LIMIT 1',
      [stayId],
    )
    if (!stayRows[0]) {
      return res.status(404).json({ success: false, message: 'Stay not found.' })
    }
    const stay = stayRows[0]

    if (!stay.inventory_enabled) {
      return res.json({
        success: true,
        data: {
          stayId,
          inventoryManaged: false,
          message: 'Please contact Diamond Hill Resort to confirm availability.',
          dates: [],
        },
      })
    }

    const days = await computeStayCalendar(pool, { stay, from: data.from, to: data.to })
    // Public shape only — never admin fields like note/baseUnits/occupiedUnits.
    const dates = days.map((day) => ({ date: day.date, availableUnits: day.availableUnits }))

    return res.json({ success: true, data: { stayId, inventoryManaged: true, dates } })
  } catch (error) {
    next(error)
  }
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

// GET /api/admin/stays/:id/availability?from=&to=
export async function getAdminStayCalendar(req, res, next) {
  try {
    const stayId = parseId(req.params.id)
    if (!stayId) return res.status(404).json({ success: false, message: 'Stay not found.' })

    const { errors, data } = validateCalendarRangeQuery(req.query)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    const [stayRows] = await pool.query(
      'SELECT id, name, inventory_enabled, total_units FROM stays WHERE id = ? LIMIT 1',
      [stayId],
    )
    if (!stayRows[0]) {
      return res.status(404).json({ success: false, message: 'Stay not found.' })
    }
    const stay = stayRows[0]

    const days = await computeStayCalendar(pool, { stay, from: data.from, to: data.to })

    return res.json({
      success: true,
      data: {
        stayId,
        stayName: stay.name,
        inventoryManaged: Boolean(stay.inventory_enabled),
        totalUnits: stay.total_units,
        days: days.map((day) => ({
          date: day.date,
          totalUnits: day.totalUnits,
          baseUnits: day.baseUnits,
          occupiedUnits: day.occupiedUnits,
          availableUnits: day.availableUnits,
          isClosed: day.isClosed,
          isOverridden: day.isOverridden,
          note: day.note,
        })),
      },
    })
  } catch (error) {
    next(error)
  }
}

// PUT /api/admin/stays/:id/availability/:date
export async function putAdminStayAvailabilityOverride(req, res, next) {
  try {
    const stayId = parseId(req.params.id)
    if (!stayId) return res.status(404).json({ success: false, message: 'Stay not found.' })

    const date = validateOverrideDateParam(req.params.date)
    if (!date) return res.status(400).json({ success: false, message: 'A valid date is required.' })

    const { errors, data } = validateOverrideInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    const [stayRows] = await pool.query('SELECT id FROM stays WHERE id = ? LIMIT 1', [stayId])
    if (!stayRows[0]) return res.status(404).json({ success: false, message: 'Stay not found.' })

    await pool.query(
      `INSERT INTO stay_availability_overrides (stay_id, date, available_units, is_closed, note)
       VALUES (?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         available_units = VALUES(available_units),
         is_closed = VALUES(is_closed),
         note = VALUES(note)`,
      [stayId, date, data.isClosed ? null : data.availableUnits, data.isClosed ? 1 : 0, data.note],
    )

    // Surfaced so the admin can immediately see whether this closes out a
    // date that already has confirmed guests — closing never cancels them
    // (see PART 22), this is purely informational.
    const [affectedRows] = await pool.query(
      `SELECT COUNT(*) AS count FROM bookings
       WHERE stay_id = ? AND status IN ('confirmed', 'checked_in') AND check_in <= ? AND check_out > ?`,
      [stayId, date, date],
    )

    const [rows] = await pool.query(
      'SELECT date, available_units, is_closed, note FROM stay_availability_overrides WHERE stay_id = ? AND date = ? LIMIT 1',
      [stayId, date],
    )

    return res.json({
      success: true,
      message: 'Availability override saved.',
      data: {
        date: rows[0].date,
        availableUnits: rows[0].available_units,
        isClosed: Boolean(rows[0].is_closed),
        note: rows[0].note,
        affectedConfirmedBookings: Number(affectedRows[0].count),
      },
    })
  } catch (error) {
    next(error)
  }
}

// DELETE /api/admin/stays/:id/availability/:date
export async function deleteAdminStayAvailabilityOverride(req, res, next) {
  try {
    const stayId = parseId(req.params.id)
    if (!stayId) return res.status(404).json({ success: false, message: 'Stay not found.' })

    const date = validateOverrideDateParam(req.params.date)
    if (!date) return res.status(400).json({ success: false, message: 'A valid date is required.' })

    await pool.query('DELETE FROM stay_availability_overrides WHERE stay_id = ? AND date = ?', [stayId, date])

    return res.json({ success: true, message: 'Availability override removed.' })
  } catch (error) {
    next(error)
  }
}
