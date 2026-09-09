import pool from '../config/db.js'
import { calculateStayPrice } from '../services/pricingService.js'
import { validateAvailabilityQuery } from '../utils/availabilityValidators.js'

// GET /api/pricing/stay?stayId=&checkIn=&checkOut=&adults=&children=
// adults/children are accepted (matching the calculateStayPrice signature
// used elsewhere) but not yet used in the calculation — nothing in this
// phase's pricing rules varies by guest count (price_unit is per_night,
// not per_person). Reusing validateAvailabilityQuery keeps the date/range
// rules (including the max-nights guard) identical to the availability API.
export async function getPublicStayPrice(req, res, next) {
  try {
    const { errors, data } = validateAvailabilityQuery(req.query)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    const [stayRows] = await pool.query(
      'SELECT id, pricing_enabled, base_price, weekend_price, tax_percentage FROM stays WHERE id = ? AND is_active = 1 LIMIT 1',
      [data.stayId],
    )
    if (!stayRows[0]) {
      return res.status(404).json({ success: false, message: 'Stay not found.' })
    }

    const result = await calculateStayPrice(pool, {
      stay: stayRows[0],
      checkIn: data.checkIn,
      checkOut: data.checkOut,
    })

    return res.json({ success: true, data: { stayId: data.stayId, ...result } })
  } catch (error) {
    next(error)
  }
}
