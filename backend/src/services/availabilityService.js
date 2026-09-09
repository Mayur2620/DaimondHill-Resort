// Availability is entirely DERIVED — from stays.total_units,
// stay_availability_overrides, and the current status of `bookings` rows.
// There is no separate counter to keep in sync, so a booking moving out of
// (or into) 'confirmed'/'checked_in' automatically changes availability on
// the very next read. See PART 14 of the phase spec this implements.

export const MAX_RANGE_NIGHTS = 30
export const MAX_CALENDAR_DAYS = 90

// Only these statuses hold inventory — see PART 5. A pending/contacted
// request never blocks a room; cancelled/checked_out never should either.
const OCCUPYING_STATUSES = ['confirmed', 'checked_in']

// Nights actually consumed by a stay from checkIn (inclusive) to checkOut
// (exclusive) — the checkout date itself is never an occupied night. All
// arithmetic is done in UTC epoch time so it can never drift a calendar
// date by a day regardless of the server's local timezone (see PART 39).
export function getNightsInRange(checkIn, checkOut) {
  const nights = []
  let current = new Date(`${checkIn}T00:00:00Z`)
  const end = new Date(`${checkOut}T00:00:00Z`)
  while (current < end) {
    nights.push(current.toISOString().slice(0, 10))
    current = new Date(current.getTime() + 24 * 60 * 60 * 1000)
  }
  return nights
}

// Inclusive on both ends — used for calendar ranges (from/to), which are a
// different shape of query than a stay's checkIn/checkOut.
export function getDatesInclusive(from, to) {
  const dates = []
  let current = new Date(`${from}T00:00:00Z`)
  const end = new Date(`${to}T00:00:00Z`)
  while (current <= end) {
    dates.push(current.toISOString().slice(0, 10))
    current = new Date(current.getTime() + 24 * 60 * 60 * 1000)
  }
  return dates
}

function nightIsOccupiedBy(booking, night) {
  return booking.check_in <= night && booking.check_out > night
}

/**
 * Computes availability for a stay across [checkIn, checkOut). Works against
 * either the shared pool or a transaction connection — both expose the same
 * `.query()` — so this same function powers the public availability check,
 * the booking-submission guard, and the confirm-time recheck inside a
 * transaction (pass `excludeBookingId` there to avoid a booking counting
 * against its own occupancy — see PART 13).
 *
 * `stay` must have { id, inventory_enabled, total_units }.
 */
export async function computeStayAvailability(db, { stay, checkIn, checkOut, excludeBookingId = null }) {
  if (!stay.inventory_enabled) {
    return { inventoryManaged: false, available: null }
  }

  const nights = getNightsInRange(checkIn, checkOut)
  if (nights.length === 0) {
    return { inventoryManaged: true, available: false, minimumAvailableUnits: 0, nights: 0, dates: [] }
  }

  const [overrideRows] = await db.query(
    `SELECT date, available_units, is_closed FROM stay_availability_overrides
     WHERE stay_id = ? AND date >= ? AND date < ?`,
    [stay.id, checkIn, checkOut],
  )
  const overridesByDate = new Map(overrideRows.map((row) => [row.date, row]))

  const excludeClause = excludeBookingId ? 'AND id != ?' : ''
  const overlapParams = [stay.id, ...OCCUPYING_STATUSES, checkOut, checkIn]
  if (excludeBookingId) overlapParams.push(excludeBookingId)
  const [bookingRows] = await db.query(
    `SELECT check_in, check_out FROM bookings
     WHERE stay_id = ? AND status IN (${OCCUPYING_STATUSES.map(() => '?').join(', ')})
       AND check_in < ? AND check_out > ? ${excludeClause}`,
    overlapParams,
  )

  const dates = nights.map((night) => {
    const override = overridesByDate.get(night)
    const baseUnits = override
      ? override.is_closed
        ? 0
        : (override.available_units ?? stay.total_units ?? 0)
      : (stay.total_units ?? 0)
    const occupied = bookingRows.filter((booking) => nightIsOccupiedBy(booking, night)).length
    return { date: night, availableUnits: Math.max(0, baseUnits - occupied) }
  })

  const minimumAvailableUnits = Math.min(...dates.map((entry) => entry.availableUnits))
  const available = dates.every((entry) => entry.availableUnits > 0)

  return { inventoryManaged: true, available, minimumAvailableUnits, nights: nights.length, dates }
}

/**
 * Full per-day admin calendar for [from, to] (inclusive) — includes the
 * base/occupied breakdown and override metadata (including the admin-only
 * `note`). Callers building a PUBLIC response must strip everything down to
 * { date, availableUnits } themselves — this function does not do that.
 */
export async function computeStayCalendar(db, { stay, from, to }) {
  const days = getDatesInclusive(from, to)
  if (!stay.inventory_enabled) {
    return days.map((date) => ({
      date,
      totalUnits: null,
      baseUnits: null,
      occupiedUnits: null,
      availableUnits: null,
      isClosed: false,
      isOverridden: false,
      note: null,
    }))
  }

  const [overrideRows] = await db.query(
    `SELECT date, available_units, is_closed, note FROM stay_availability_overrides
     WHERE stay_id = ? AND date >= ? AND date <= ?`,
    [stay.id, from, to],
  )
  const overridesByDate = new Map(overrideRows.map((row) => [row.date, row]))

  const [bookingRows] = await db.query(
    `SELECT check_in, check_out FROM bookings
     WHERE stay_id = ? AND status IN (${OCCUPYING_STATUSES.map(() => '?').join(', ')})
       AND check_in <= ? AND check_out > ?`,
    [stay.id, ...OCCUPYING_STATUSES, to, from],
  )

  return days.map((date) => {
    const override = overridesByDate.get(date)
    const isClosed = Boolean(override?.is_closed)
    const baseUnits = override
      ? isClosed
        ? 0
        : (override.available_units ?? stay.total_units ?? 0)
      : (stay.total_units ?? 0)
    const occupiedUnits = bookingRows.filter((booking) => nightIsOccupiedBy(booking, date)).length
    return {
      date,
      totalUnits: stay.total_units,
      baseUnits,
      occupiedUnits,
      availableUnits: Math.max(0, baseUnits - occupiedUnits),
      isClosed,
      isOverridden: Boolean(override) && !isClosed && override.available_units !== null,
      note: override?.note ?? null,
    }
  })
}
