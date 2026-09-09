import { MAX_CALENDAR_DAYS, MAX_RANGE_NIGHTS } from '../services/availabilityService.js'

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function isValidDateString(value) {
  if (!DATE_PATTERN.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime())
}

function todayDateString() {
  // Same IST-fixed "today" used for booking date validation — see
  // backend/src/utils/bookingValidators.js for why this isn't server UTC.
  const IST_OFFSET_MINUTES = 5.5 * 60
  return new Date(Date.now() + IST_OFFSET_MINUTES * 60000).toISOString().slice(0, 10)
}

function nightsBetween(checkIn, checkOut) {
  const start = new Date(`${checkIn}T00:00:00Z`)
  const end = new Date(`${checkOut}T00:00:00Z`)
  return Math.round((end.getTime() - start.getTime()) / (24 * 60 * 60 * 1000))
}

/**
 * Validates a stayId/checkIn/checkOut query for the availability-check
 * endpoints. Returns { errors, data: { stayId, checkIn, checkOut } }.
 */
export function validateAvailabilityQuery(query = {}) {
  const errors = []
  const data = {}

  const stayId = Number.parseInt(query.stayId, 10)
  if (!Number.isInteger(stayId) || stayId <= 0) {
    errors.push('A valid stayId is required.')
  } else {
    data.stayId = stayId
  }

  const checkIn = typeof query.checkIn === 'string' ? query.checkIn.trim() : ''
  const checkOut = typeof query.checkOut === 'string' ? query.checkOut.trim() : ''

  if (!checkIn || !isValidDateString(checkIn)) {
    errors.push('A valid checkIn date is required.')
  } else if (checkIn < todayDateString()) {
    errors.push('checkIn cannot be in the past.')
  } else {
    data.checkIn = checkIn
  }

  if (!checkOut || !isValidDateString(checkOut)) {
    errors.push('A valid checkOut date is required.')
  } else {
    data.checkOut = checkOut
  }

  if (data.checkIn && data.checkOut) {
    if (data.checkOut <= data.checkIn) {
      errors.push('checkOut must be after checkIn.')
    } else if (nightsBetween(data.checkIn, data.checkOut) > MAX_RANGE_NIGHTS) {
      errors.push(`Date range cannot exceed ${MAX_RANGE_NIGHTS} nights.`)
    }
  }

  return { errors, data }
}

/**
 * Validates a from/to calendar-range query (both inclusive).
 */
export function validateCalendarRangeQuery(query = {}) {
  const errors = []
  const data = {}

  const from = typeof query.from === 'string' ? query.from.trim() : ''
  const to = typeof query.to === 'string' ? query.to.trim() : ''

  if (!from || !isValidDateString(from)) {
    errors.push('A valid "from" date is required.')
  } else {
    data.from = from
  }

  if (!to || !isValidDateString(to)) {
    errors.push('A valid "to" date is required.')
  } else {
    data.to = to
  }

  if (data.from && data.to) {
    if (data.to < data.from) {
      errors.push('"to" must be on or after "from".')
    } else {
      const days = Math.round(
        (new Date(`${data.to}T00:00:00Z`).getTime() - new Date(`${data.from}T00:00:00Z`).getTime()) /
          (24 * 60 * 60 * 1000),
      ) + 1
      if (days > MAX_CALENDAR_DAYS) {
        errors.push(`Calendar range cannot exceed ${MAX_CALENDAR_DAYS} days.`)
      }
    }
  }

  return { errors, data }
}

/**
 * Validates a single override date path param.
 */
export function validateOverrideDateParam(rawDate) {
  const date = typeof rawDate === 'string' ? rawDate.trim() : ''
  return isValidDateString(date) ? date : null
}

/**
 * Validates the PUT .../availability/:date body.
 * Returns { errors, data: { isClosed, availableUnits, note } }.
 */
export function validateOverrideInput(body = {}) {
  const errors = []
  const data = {}

  data.isClosed = Boolean(body.isClosed)

  if (body.availableUnits === undefined || body.availableUnits === null || body.availableUnits === '') {
    data.availableUnits = null
  } else {
    const availableUnits = Number(body.availableUnits)
    if (!Number.isInteger(availableUnits) || availableUnits < 0) {
      errors.push('Available units must be a non-negative whole number.')
    } else {
      data.availableUnits = availableUnits
    }
  }

  const note = typeof body.note === 'string' ? body.note.trim() : ''
  if (note.length > 500) {
    errors.push('Note must be under 500 characters.')
  }
  data.note = note || null

  return { errors, data }
}
