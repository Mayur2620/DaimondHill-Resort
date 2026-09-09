import pool from '../config/db.js'
import {
  sendBookingCancelledEmail,
  sendBookingConfirmedEmail,
  sendBookingRequestGuestEmail,
  sendNewBookingAdminEmail,
} from '../services/emailService.js'
import { computeStayAvailability } from '../services/availabilityService.js'
import { calculateStayPrice } from '../services/pricingService.js'
import { generateBookingReference } from '../utils/bookingReference.js'
import { validateBookingInput } from '../utils/bookingValidators.js'

const ALLOWED_STATUSES = ['pending', 'contacted', 'confirmed', 'checked_in', 'checked_out', 'cancelled']
const DEFAULT_LIMIT = 20
const MAX_LIMIT = 100
const MAX_REFERENCE_ATTEMPTS = 5

function mapAdminBooking(row) {
  return {
    id: row.id,
    bookingReference: row.booking_reference,
    stayId: row.stay_id,
    stayName: row.stay_name ?? null,
    staySlug: row.stay_slug ?? null,
    guestName: row.guest_name,
    mobile: row.mobile,
    email: row.email,
    checkIn: row.check_in,
    checkOut: row.check_out,
    adults: row.adults,
    children: row.children,
    totalGuests: row.total_guests,
    specialRequest: row.special_request,
    status: row.status,
    adminNotes: row.admin_notes,
    quotedSubtotal: row.quoted_subtotal !== null ? Number(row.quoted_subtotal) : null,
    quotedTax: row.quoted_tax !== null ? Number(row.quoted_tax) : null,
    quotedTotal: row.quoted_total !== null ? Number(row.quoted_total) : null,
    quotedCurrency: row.quoted_currency,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function mapEmailLog(row) {
  return {
    emailType: row.email_type,
    recipient: row.recipient,
    status: row.status,
    sentAt: row.sent_at,
    createdAt: row.created_at,
  }
}

function parseId(rawId) {
  const id = Number.parseInt(rawId, 10)
  return Number.isInteger(id) && id > 0 ? id : null
}

async function generateUniqueBookingReference() {
  for (let attempt = 0; attempt < MAX_REFERENCE_ATTEMPTS; attempt += 1) {
    const candidate = generateBookingReference()
    const [rows] = await pool.query('SELECT id FROM bookings WHERE booking_reference = ? LIMIT 1', [
      candidate,
    ])
    if (rows.length === 0) return candidate
  }
  // Astronomically unlikely — the random segment alone has ~1M combinations
  // per day. If every attempt collided, something is wrong; fail loudly.
  throw new Error('Unable to generate a unique booking reference. Please try again.')
}

// ---------------------------------------------------------------------------
// Public
// ---------------------------------------------------------------------------

export async function createBooking(req, res, next) {
  try {
    const { errors, data } = validateBookingInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    // This is a booking REQUEST, not instant booking. We still verify the
    // stay is real and currently bookable — and, only for stays with
    // inventory management turned on, that at least one unit is free for
    // every requested night. A stay with inventory disabled always accepts
    // the request; the guest is asking for manual availability confirmation.
    const [stayRows] = await pool.query(
      `SELECT id, inventory_enabled, total_units, pricing_enabled, base_price, weekend_price, tax_percentage
       FROM stays WHERE id = ? AND is_active = 1 LIMIT 1`,
      [data.stayId],
    )
    if (stayRows.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'The selected stay is not available for booking. Please choose another stay.',
      })
    }

    const stay = stayRows[0]
    if (stay.inventory_enabled) {
      const availability = await computeStayAvailability(pool, {
        stay,
        checkIn: data.checkIn,
        checkOut: data.checkOut,
      })
      if (!availability.available) {
        return res.status(409).json({
          success: false,
          message:
            'The selected stay is not currently available for all of these dates. Please choose different dates or contact the resort.',
        })
      }
    }

    // Backend is authoritative on price — the frontend never supplies (and
    // this endpoint never trusts) a quoted amount. Computed once here and
    // frozen into the booking row; later Stay price changes never touch it
    // (see PART 46 of the phase spec this implements).
    let priceQuote = null
    if (stay.pricing_enabled) {
      const priceResult = await calculateStayPrice(pool, { stay, checkIn: data.checkIn, checkOut: data.checkOut })
      if (priceResult.pricingAvailable) {
        priceQuote = {
          subtotal: priceResult.subtotal,
          tax: priceResult.taxAmount,
          total: priceResult.estimatedTotal,
          currency: priceResult.currency,
        }
      }
    }

    const bookingReference = await generateUniqueBookingReference()

    const [result] = await pool.query(
      `INSERT INTO bookings
        (booking_reference, stay_id, guest_name, mobile, email, check_in, check_out, adults, children, total_guests, special_request, status, quoted_subtotal, quoted_tax, quoted_total, quoted_currency)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?)`,
      [
        bookingReference,
        data.stayId,
        data.guestName,
        data.mobile,
        data.email,
        data.checkIn,
        data.checkOut,
        data.adults,
        data.children,
        data.totalGuests,
        data.specialRequest,
        priceQuote?.subtotal ?? null,
        priceQuote?.tax ?? null,
        priceQuote?.total ?? null,
        priceQuote?.currency ?? 'INR',
      ],
    )

    // The booking is durably saved — everything below (including the email
    // send) is secondary and must never change this response or undo the
    // insert above, so the response is sent before we touch email at all.
    res.status(201).json({
      success: true,
      message: 'Your booking request has been received.',
      data: {
        bookingReference,
        status: 'pending',
        ...(priceQuote
          ? {
              estimatedSubtotal: priceQuote.subtotal,
              estimatedTax: priceQuote.tax,
              estimatedTotal: priceQuote.total,
              currency: priceQuote.currency,
            }
          : {}),
      },
    })

    void dispatchBookingCreatedEmails(result.insertId)
  } catch (error) {
    next(error)
  }
}

// Fire-and-forget, runs after the guest's response has already been sent —
// any failure here (including the SELECT itself) must only ever be logged,
// never passed to `next()`, since the response is already committed.
async function dispatchBookingCreatedEmails(bookingId) {
  try {
    const [rows] = await pool.query(
      `SELECT b.*, s.name AS stay_name, s.slug AS stay_slug
       FROM bookings b LEFT JOIN stays s ON s.id = b.stay_id WHERE b.id = ? LIMIT 1`,
      [bookingId],
    )
    if (!rows[0]) return
    const booking = mapAdminBooking(rows[0])
    await Promise.all([sendBookingRequestGuestEmail(booking), sendNewBookingAdminEmail(booking)])
  } catch (error) {
    console.error('[email] Unexpected error while sending booking-created emails:', error.message)
  }
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export async function listAdminBookings(req, res, next) {
  try {
    let page = Number.parseInt(req.query.page, 10)
    if (!Number.isInteger(page) || page < 1) page = 1

    let limit = Number.parseInt(req.query.limit, 10)
    if (!Number.isInteger(limit) || limit < 1) limit = DEFAULT_LIMIT
    if (limit > MAX_LIMIT) limit = MAX_LIMIT

    const where = []
    const params = []

    const status = typeof req.query.status === 'string' ? req.query.status.trim() : ''
    if (status) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`,
        })
      }
      where.push('b.status = ?')
      params.push(status)
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
    if (search) {
      // Escape LIKE wildcards so a literal "%" or "_" in the search text
      // behaves as a literal character rather than a wildcard.
      const likeTerm = `%${search.replace(/[%_\\]/g, (match) => `\\${match}`)}%`
      where.push('(b.booking_reference LIKE ? OR b.guest_name LIKE ? OR b.mobile LIKE ? OR b.email LIKE ?)')
      params.push(likeTerm, likeTerm, likeTerm, likeTerm)
    }

    // Date range filters apply to the stay's check-in date — the question an
    // admin triaging bookings actually asks is "who's arriving in this window".
    const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/
    const fromDate = typeof req.query.fromDate === 'string' ? req.query.fromDate.trim() : ''
    if (fromDate) {
      if (!DATE_PATTERN.test(fromDate)) {
        return res.status(400).json({ success: false, message: 'fromDate must be a valid date (YYYY-MM-DD).' })
      }
      where.push('b.check_in >= ?')
      params.push(fromDate)
    }

    const toDate = typeof req.query.toDate === 'string' ? req.query.toDate.trim() : ''
    if (toDate) {
      if (!DATE_PATTERN.test(toDate)) {
        return res.status(400).json({ success: false, message: 'toDate must be a valid date (YYYY-MM-DD).' })
      }
      where.push('b.check_in <= ?')
      params.push(toDate)
    }

    const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''
    const offset = (page - 1) * limit

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM bookings b ${whereClause}`,
      params,
    )
    const total = Number(countRows[0].total)

    const [rows] = await pool.query(
      `SELECT b.*, s.name AS stay_name, s.slug AS stay_slug
       FROM bookings b
       LEFT JOIN stays s ON s.id = b.stay_id
       ${whereClause}
       ORDER BY b.created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset],
    )

    return res.json({
      success: true,
      data: rows.map(mapAdminBooking),
      pagination: {
        page,
        limit,
        total,
        totalPages: total > 0 ? Math.ceil(total / limit) : 0,
      },
    })
  } catch (error) {
    next(error)
  }
}

export async function getAdminBooking(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Booking not found.' })

    const [rows] = await pool.query(
      `SELECT b.*, s.name AS stay_name, s.slug AS stay_slug
       FROM bookings b
       LEFT JOIN stays s ON s.id = b.stay_id
       WHERE b.id = ? LIMIT 1`,
      [id],
    )
    if (!rows[0]) return res.status(404).json({ success: false, message: 'Booking not found.' })

    const [emailLogRows] = await pool.query(
      `SELECT email_type, recipient, status, sent_at, created_at
       FROM email_logs WHERE booking_id = ? ORDER BY created_at DESC`,
      [id],
    )

    return res.json({
      success: true,
      data: { ...mapAdminBooking(rows[0]), emailLogs: emailLogRows.map(mapEmailLog) },
    })
  } catch (error) {
    next(error)
  }
}

export async function updateBookingStatus(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Booking not found.' })

    const status = typeof req.body.status === 'string' ? req.body.status.trim() : ''
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`,
      })
    }

    const connection = await pool.getConnection()
    let previousStatus
    let booking

    try {
      await connection.beginTransaction()

      // Lock the booking row for the life of this transaction so two
      // concurrent status changes on the same booking can't race.
      const [bookingRows] = await connection.query('SELECT * FROM bookings WHERE id = ? LIMIT 1 FOR UPDATE', [id])
      if (!bookingRows[0]) {
        await connection.rollback()
        return res.status(404).json({ success: false, message: 'Booking not found.' })
      }
      const existingBooking = bookingRows[0]
      previousStatus = existingBooking.status

      // The critical overbooking guard: confirming a booking must recheck
      // inventory inside this same transaction, not trust whatever the
      // guest's original request-time check said (PART 12). Locking the
      // STAY row is what actually prevents two concurrent confirmations
      // for the same stay from both succeeding — a second transaction
      // confirming a different booking for this stay blocks here until
      // this one commits or rolls back, so it always recomputes occupancy
      // against up-to-date data (PART 48's collision test).
      if (status === 'confirmed') {
        const [stayRows] = await connection.query(
          'SELECT id, inventory_enabled, total_units FROM stays WHERE id = ? LIMIT 1 FOR UPDATE',
          [existingBooking.stay_id],
        )
        const stay = stayRows[0]

        if (stay?.inventory_enabled) {
          const availability = await computeStayAvailability(connection, {
            stay,
            checkIn: existingBooking.check_in,
            checkOut: existingBooking.check_out,
            // A booking that's already confirmed must never count against
            // its own occupancy when re-evaluating (PART 13) — otherwise
            // re-saving confirmed -> confirmed would see itself as the
            // occupant and spuriously report the stay as full.
            excludeBookingId: id,
          })
          if (!availability.available) {
            await connection.rollback()
            return res.status(409).json({
              success: false,
              message: 'This stay is no longer available for the selected dates.',
            })
          }
        }
      }

      await connection.query('UPDATE bookings SET status = ? WHERE id = ?', [status, id])

      const [rows] = await connection.query(
        `SELECT b.*, s.name AS stay_name, s.slug AS stay_slug
         FROM bookings b LEFT JOIN stays s ON s.id = b.stay_id WHERE b.id = ? LIMIT 1`,
        [id],
      )
      booking = mapAdminBooking(rows[0])

      await connection.commit()
    } catch (error) {
      await connection.rollback().catch(() => {})
      throw error
    } finally {
      connection.release()
    }

    // The status update is already committed — same as booking creation,
    // the response goes out before email is attempted, and email failure
    // can never undo or affect it. Confirmation email only ever fires
    // after this successful commit, never before (PART 42).
    res.json({ success: true, message: 'Booking status updated.', data: booking })

    if (previousStatus !== status) {
      if (status === 'confirmed') {
        sendBookingConfirmedEmail(booking).catch((error) =>
          console.error('[email] Unexpected error sending confirmation email:', error.message),
        )
      } else if (status === 'cancelled') {
        sendBookingCancelledEmail(booking).catch((error) =>
          console.error('[email] Unexpected error sending cancellation email:', error.message),
        )
      }
    }
  } catch (error) {
    next(error)
  }
}

export async function updateBookingNotes(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Booking not found.' })

    const adminNotes = typeof req.body.adminNotes === 'string' ? req.body.adminNotes.trim() : ''
    if (adminNotes.length > 2000) {
      return res.status(400).json({ success: false, message: 'Admin notes must be under 2000 characters.' })
    }

    const [result] = await pool.query('UPDATE bookings SET admin_notes = ? WHERE id = ?', [
      adminNotes || null,
      id,
    ])
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Booking not found.' })
    }

    const [rows] = await pool.query(
      `SELECT b.*, s.name AS stay_name, s.slug AS stay_slug
       FROM bookings b LEFT JOIN stays s ON s.id = b.stay_id WHERE b.id = ? LIMIT 1`,
      [id],
    )
    return res.json({ success: true, message: 'Admin notes updated.', data: mapAdminBooking(rows[0]) })
  } catch (error) {
    next(error)
  }
}
