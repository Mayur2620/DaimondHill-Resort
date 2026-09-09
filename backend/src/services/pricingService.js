import { getNightsInRange } from './availabilityService.js'

// Weekend days for weekend pricing, as JS/MySQL day-of-week numbers
// (0 = Sunday ... 6 = Saturday), evaluated in UTC to match the UTC-safe
// date arithmetic used throughout (see availabilityService.js PART 39).
// Centralized here rather than scattered through the pricing logic so it's
// the one place to change if the resort's business rules differ — kept as
// a backend constant for now rather than an admin setting (not yet
// confirmed as something the resort needs to change per-booking).
const WEEKEND_DAYS = new Set([0, 6]) // Sunday, Saturday

function isWeekendNight(dateStr) {
  const day = new Date(`${dateStr}T00:00:00Z`).getUTCDay()
  return WEEKEND_DAYS.has(day)
}

// Avoids compounding floating-point drift across repeated additions —
// MySQL DECIMAL columns are exact at rest, this keeps JS-side arithmetic
// clean too (see PART 48 of the phase spec this implements).
function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

// Rate priority per night (highest wins) — see PART 5:
//   1. Active date-specific override covering this night (highest
//      `priority` value wins; equal priority breaks on most-recently-
//      updated, a deterministic tie-break — admin input also discourages
//      creating equal-priority overlaps in the first place)
//   2. Weekend price, if configured and this night falls on a weekend day
//   3. Base price
//   4. No price configured
function resolveNightRate(night, stay, overrides) {
  const applicable = overrides.filter(
    (rate) => rate.is_active && rate.start_date <= night && rate.end_date >= night,
  )
  if (applicable.length > 0) {
    applicable.sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    })
    const winner = applicable[0]
    return { rate: Number(winner.nightly_price), rateType: 'seasonal', rateName: winner.name }
  }

  if (isWeekendNight(night) && stay.weekend_price !== null && stay.weekend_price !== undefined) {
    return { rate: Number(stay.weekend_price), rateType: 'weekend' }
  }

  if (stay.base_price !== null && stay.base_price !== undefined) {
    return { rate: Number(stay.base_price), rateType: 'base' }
  }

  return null
}

/**
 * Calculates an estimated stay price across [checkIn, checkOut) — the same
 * night-boundary logic as computeStayAvailability (checkout night is never
 * charged). Works against either the shared pool or a transaction
 * connection. `stay` must have { id, pricing_enabled, base_price,
 * weekend_price, tax_percentage }.
 */
export async function calculateStayPrice(db, { stay, checkIn, checkOut }) {
  if (!stay.pricing_enabled) {
    return { pricingAvailable: false, message: 'Please contact Diamond Hill Resort for pricing.' }
  }

  const nights = getNightsInRange(checkIn, checkOut)
  if (nights.length === 0) {
    return { pricingAvailable: false, message: 'Please select valid check-in and check-out dates.' }
  }

  const [overrideRows] = await db.query(
    `SELECT * FROM stay_rate_overrides
     WHERE stay_id = ? AND is_active = 1 AND start_date <= ? AND end_date >= ?`,
    [stay.id, checkOut, checkIn],
  )

  const nightlyBreakdown = []
  let subtotal = 0
  let hasUnpriced = false

  for (const night of nights) {
    const resolved = resolveNightRate(night, stay, overrideRows)
    if (!resolved) {
      hasUnpriced = true
      nightlyBreakdown.push({ date: night, rate: null, rateType: 'none' })
      continue
    }
    subtotal = roundMoney(subtotal + resolved.rate)
    nightlyBreakdown.push({
      date: night,
      rate: resolved.rate,
      rateType: resolved.rateType,
      ...(resolved.rateType === 'seasonal' ? { rateName: resolved.rateName } : {}),
    })
  }

  // Structurally shouldn't happen once pricing is enabled (base_price is
  // required at that point — see stayValidators.js), but never present a
  // partial/broken estimate if it somehow does.
  if (hasUnpriced) {
    return { pricingAvailable: false, message: 'Please contact Diamond Hill Resort for pricing.' }
  }

  const hasTax = stay.tax_percentage !== null && stay.tax_percentage !== undefined
  const taxAmount = hasTax ? roundMoney((subtotal * Number(stay.tax_percentage)) / 100) : 0
  const estimatedTotal = roundMoney(subtotal + taxAmount)

  return {
    pricingAvailable: true,
    nights: nights.length,
    subtotal,
    taxAmount,
    taxPercentage: hasTax ? Number(stay.tax_percentage) : null,
    estimatedTotal,
    currency: 'INR',
    nightlyBreakdown,
  }
}
