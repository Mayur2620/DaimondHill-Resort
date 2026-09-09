import { MAX_RANGE_NIGHTS } from '../services/availabilityService.js'
import { normalizeMobile } from './validators.js'

const MOBILE_PATTERN = /^[6-9]\d{9}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function isValidDateString(value) {
  if (!DATE_PATTERN.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime())
}

// "Today" as a calendar date in India (Asia/Kolkata, UTC+5:30) — the resort's
// local timezone — regardless of where the server process itself runs.
// Guests pick dates on a plain YYYY-MM-DD <input>, with no time zone info, so
// this is what "in the past" is compared against.
const IST_OFFSET_MINUTES = 5.5 * 60

function todayDateString() {
  const istNow = new Date(Date.now() + IST_OFFSET_MINUTES * 60000)
  return istNow.toISOString().slice(0, 10)
}

/**
 * Validates and normalizes a public booking request submission.
 * Returns { errors: string[], data: object }. Does NOT check that the
 * stay exists/is active — that requires a database lookup, done by the
 * controller. `data.totalGuests` is always computed here, never trusted
 * from the client.
 */
export function validateBookingInput(body = {}) {
  const errors = []
  const data = {}

  const stayIdRaw = body.stayId
  const stayId = Number.parseInt(stayIdRaw, 10)
  if (!Number.isInteger(stayId) || stayId <= 0 || String(stayIdRaw).trim() === '') {
    errors.push('Please select a stay.')
  } else {
    data.stayId = stayId
  }

  const guestName = typeof body.guestName === 'string' ? body.guestName.trim() : ''
  if (!guestName) {
    errors.push('Please enter your full name.')
  } else if (guestName.length > 120) {
    errors.push('Name must be under 120 characters.')
  } else {
    data.guestName = guestName
  }

  const mobileDigits = normalizeMobile(body.mobile)
  if (!mobileDigits) {
    errors.push('Please provide your mobile number.')
  } else if (!MOBILE_PATTERN.test(mobileDigits)) {
    errors.push('Please provide a valid mobile number.')
  } else {
    data.mobile = mobileDigits
  }

  const email = typeof body.email === 'string' ? body.email.trim() : ''
  if (email) {
    if (email.length > 190 || !EMAIL_PATTERN.test(email)) {
      errors.push('Please provide a valid email address.')
    } else {
      data.email = email
    }
  } else {
    data.email = null
  }

  const today = todayDateString()
  const checkIn = typeof body.checkIn === 'string' ? body.checkIn.trim() : ''
  if (!checkIn) {
    errors.push('Please provide a check-in date.')
  } else if (!isValidDateString(checkIn)) {
    errors.push('Please provide a valid check-in date.')
  } else if (checkIn < today) {
    errors.push('Check-in date cannot be in the past.')
  } else {
    data.checkIn = checkIn
  }

  const checkOut = typeof body.checkOut === 'string' ? body.checkOut.trim() : ''
  if (!checkOut) {
    errors.push('Please provide a check-out date.')
  } else if (!isValidDateString(checkOut)) {
    errors.push('Please provide a valid check-out date.')
  } else {
    data.checkOut = checkOut
  }

  if (data.checkIn && data.checkOut && data.checkOut <= data.checkIn) {
    errors.push('Check-out date must be after check-in date.')
  } else if (data.checkIn && data.checkOut) {
    const nights = Math.round(
      (new Date(`${data.checkOut}T00:00:00Z`).getTime() - new Date(`${data.checkIn}T00:00:00Z`).getTime()) /
        (24 * 60 * 60 * 1000),
    )
    if (nights > MAX_RANGE_NIGHTS) {
      errors.push(`Booking range cannot exceed ${MAX_RANGE_NIGHTS} nights.`)
    }
  }

  const adults = Number(body.adults)
  if (!Number.isInteger(adults) || adults < 1 || adults > 50) {
    errors.push('Please provide a valid number of adults (at least 1).')
  } else {
    data.adults = adults
  }

  if (body.children !== undefined && body.children !== null && String(body.children).trim() !== '') {
    const children = Number(body.children)
    if (!Number.isInteger(children) || children < 0 || children > 50) {
      errors.push('Please provide a valid number of children.')
    } else {
      data.children = children
    }
  } else {
    data.children = 0
  }

  // Total guests is always computed here — never trusted from the client.
  if (data.adults !== undefined && data.children !== undefined) {
    data.totalGuests = data.adults + data.children
  }

  const specialRequest = typeof body.specialRequest === 'string' ? body.specialRequest.trim() : ''
  if (specialRequest.length > 1000) {
    errors.push('Special request must be under 1000 characters.')
  }
  data.specialRequest = specialRequest || null

  return { errors, data }
}
