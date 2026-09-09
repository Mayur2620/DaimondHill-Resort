import pool from '../config/db.js'
import { calculateStayPrice } from '../services/pricingService.js'
import { validateAvailabilityQuery } from '../utils/availabilityValidators.js'
import { validateStayRateInput } from '../utils/stayRateValidators.js'

function parseId(rawId) {
  const id = Number.parseInt(rawId, 10)
  return Number.isInteger(id) && id > 0 ? id : null
}

function mapStayRate(row) {
  return {
    id: row.id,
    stayId: row.stay_id,
    name: row.name,
    startDate: row.start_date,
    endDate: row.end_date,
    nightlyPrice: Number(row.nightly_price),
    priority: row.priority,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function mapStaySummary(row) {
  return {
    id: row.id,
    name: row.name,
    pricingEnabled: Boolean(row.pricing_enabled),
    basePrice: row.base_price !== null ? Number(row.base_price) : null,
    weekendPrice: row.weekend_price !== null ? Number(row.weekend_price) : null,
    priceUnit: row.price_unit,
    taxPercentage: row.tax_percentage !== null ? Number(row.tax_percentage) : null,
  }
}

// Soft business-rule guard (PART 5): reject creating/updating a rate whose
// date range overlaps an existing ACTIVE rate at the SAME priority for the
// same stay — different priorities may overlap freely (that's the point of
// priority), but same-priority overlaps are ambiguous and best prevented
// at input time rather than resolved unpredictably at read time.
async function findConflictingRate({ stayId, startDate, endDate, priority, excludeId }) {
  const params = [stayId, priority, endDate, startDate]
  let query = `SELECT id, name, start_date, end_date FROM stay_rate_overrides
     WHERE stay_id = ? AND is_active = 1 AND priority = ? AND start_date <= ? AND end_date >= ?`
  if (excludeId) {
    query += ' AND id != ?'
    params.push(excludeId)
  }
  query += ' LIMIT 1'
  const [rows] = await pool.query(query, params)
  return rows[0] || null
}

// ---------------------------------------------------------------------------
// Admin — GET /api/admin/stays/:id/rates
// ---------------------------------------------------------------------------

export async function listStayRates(req, res, next) {
  try {
    const stayId = parseId(req.params.id)
    if (!stayId) return res.status(404).json({ success: false, message: 'Stay not found.' })

    const [stayRows] = await pool.query(
      'SELECT id, name, pricing_enabled, base_price, weekend_price, price_unit, tax_percentage FROM stays WHERE id = ? LIMIT 1',
      [stayId],
    )
    if (!stayRows[0]) return res.status(404).json({ success: false, message: 'Stay not found.' })

    const [rateRows] = await pool.query(
      'SELECT * FROM stay_rate_overrides WHERE stay_id = ? ORDER BY start_date DESC, priority DESC',
      [stayId],
    )

    return res.json({
      success: true,
      data: { stay: mapStaySummary(stayRows[0]), rates: rateRows.map(mapStayRate) },
    })
  } catch (error) {
    next(error)
  }
}

export async function createStayRate(req, res, next) {
  try {
    const stayId = parseId(req.params.id)
    if (!stayId) return res.status(404).json({ success: false, message: 'Stay not found.' })

    const [stayRows] = await pool.query('SELECT id FROM stays WHERE id = ? LIMIT 1', [stayId])
    if (!stayRows[0]) return res.status(404).json({ success: false, message: 'Stay not found.' })

    const { errors, data } = validateStayRateInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    if (data.isActive) {
      const conflict = await findConflictingRate({
        stayId,
        startDate: data.startDate,
        endDate: data.endDate,
        priority: data.priority,
      })
      if (conflict) {
        return res.status(409).json({
          success: false,
          message: `This overlaps "${conflict.name}" which already uses priority ${data.priority}. Adjust the priority or date range.`,
        })
      }
    }

    const [result] = await pool.query(
      `INSERT INTO stay_rate_overrides (stay_id, name, start_date, end_date, nightly_price, priority, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [stayId, data.name, data.startDate, data.endDate, data.nightlyPrice, data.priority, data.isActive ? 1 : 0],
    )

    const [rows] = await pool.query('SELECT * FROM stay_rate_overrides WHERE id = ? LIMIT 1', [result.insertId])

    return res.status(201).json({ success: true, message: 'Rate created successfully.', data: mapStayRate(rows[0]) })
  } catch (error) {
    next(error)
  }
}

export async function updateStayRate(req, res, next) {
  try {
    const stayId = parseId(req.params.id)
    const rateId = parseId(req.params.rateId)
    if (!stayId || !rateId) return res.status(404).json({ success: false, message: 'Rate not found.' })

    const [existingRows] = await pool.query(
      'SELECT id FROM stay_rate_overrides WHERE id = ? AND stay_id = ? LIMIT 1',
      [rateId, stayId],
    )
    if (!existingRows[0]) return res.status(404).json({ success: false, message: 'Rate not found.' })

    const { errors, data } = validateStayRateInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    if (data.isActive) {
      const conflict = await findConflictingRate({
        stayId,
        startDate: data.startDate,
        endDate: data.endDate,
        priority: data.priority,
        excludeId: rateId,
      })
      if (conflict) {
        return res.status(409).json({
          success: false,
          message: `This overlaps "${conflict.name}" which already uses priority ${data.priority}. Adjust the priority or date range.`,
        })
      }
    }

    await pool.query(
      `UPDATE stay_rate_overrides SET name = ?, start_date = ?, end_date = ?, nightly_price = ?, priority = ?, is_active = ?
       WHERE id = ?`,
      [data.name, data.startDate, data.endDate, data.nightlyPrice, data.priority, data.isActive ? 1 : 0, rateId],
    )

    const [rows] = await pool.query('SELECT * FROM stay_rate_overrides WHERE id = ? LIMIT 1', [rateId])
    return res.json({ success: true, message: 'Rate updated successfully.', data: mapStayRate(rows[0]) })
  } catch (error) {
    next(error)
  }
}

export async function updateStayRateStatus(req, res, next) {
  try {
    const stayId = parseId(req.params.id)
    const rateId = parseId(req.params.rateId)
    if (!stayId || !rateId) return res.status(404).json({ success: false, message: 'Rate not found.' })

    if (typeof req.body.isActive !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isActive must be true or false.' })
    }

    const [result] = await pool.query(
      'UPDATE stay_rate_overrides SET is_active = ? WHERE id = ? AND stay_id = ?',
      [req.body.isActive ? 1 : 0, rateId, stayId],
    )
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Rate not found.' })

    const [rows] = await pool.query('SELECT * FROM stay_rate_overrides WHERE id = ? LIMIT 1', [rateId])
    return res.json({ success: true, message: 'Rate status updated.', data: mapStayRate(rows[0]) })
  } catch (error) {
    next(error)
  }
}

export async function deleteStayRate(req, res, next) {
  try {
    const stayId = parseId(req.params.id)
    const rateId = parseId(req.params.rateId)
    if (!stayId || !rateId) return res.status(404).json({ success: false, message: 'Rate not found.' })

    // Deleting a pricing rule never touches the stay, bookings, or
    // availability — it only removes this one seasonal rate row.
    const [result] = await pool.query('DELETE FROM stay_rate_overrides WHERE id = ? AND stay_id = ?', [
      rateId,
      stayId,
    ])
    if (result.affectedRows === 0) return res.status(404).json({ success: false, message: 'Rate not found.' })

    return res.json({ success: true, message: 'Rate deleted successfully.' })
  } catch (error) {
    next(error)
  }
}

// GET /api/admin/stays/:id/rates/preview?checkIn=&checkOut=
// Reuses the exact same calculation a guest would get — never a separate
// implementation, so what the admin sees here is provably what the public
// pricing API and booking flow will compute.
export async function previewStayPrice(req, res, next) {
  try {
    const stayId = parseId(req.params.id)
    if (!stayId) return res.status(404).json({ success: false, message: 'Stay not found.' })

    const { errors, data } = validateAvailabilityQuery({ ...req.query, stayId: String(stayId) })
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    const [stayRows] = await pool.query(
      'SELECT id, pricing_enabled, base_price, weekend_price, tax_percentage FROM stays WHERE id = ? LIMIT 1',
      [stayId],
    )
    if (!stayRows[0]) return res.status(404).json({ success: false, message: 'Stay not found.' })

    const result = await calculateStayPrice(pool, {
      stay: stayRows[0],
      checkIn: data.checkIn,
      checkOut: data.checkOut,
    })

    return res.json({ success: true, data: { stayId, ...result } })
  } catch (error) {
    next(error)
  }
}
