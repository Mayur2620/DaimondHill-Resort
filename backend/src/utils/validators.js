const MOBILE_PATTERN = /^[6-9]\d{9}$/
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export const ALLOWED_INTERESTS = [
  'Stay',
  'Trekking',
  'Jungle Safari',
  'Camping',
  'Lunch / Dinner',
  'Family Trip',
  'Group Trip',
  'Other',
]

// Accepts common ways people type an Indian mobile number (with +91, 91, or a
// leading 0) and normalizes down to the plain 10 digits before validating.
export function normalizeMobile(raw) {
  let digits = String(raw ?? '').replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2)
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1)
  }
  return digits
}

function isValidDateString(value) {
  if (!DATE_PATTERN.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime())
}

/**
 * Validates and normalizes an enquiry submission.
 * Returns { errors: string[], data: object } — data only contains clean,
 * safe-to-insert values (never persist req.body directly).
 */
export function validateEnquiryInput(body = {}) {
  const errors = []
  const data = {}

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  if (!name) {
    errors.push('Please enter your name.')
  } else if (name.length > 120) {
    errors.push('Name must be under 120 characters.')
  } else {
    data.name = name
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

  const checkIn = typeof body.checkIn === 'string' ? body.checkIn.trim() : ''
  if (checkIn) {
    if (!isValidDateString(checkIn)) {
      errors.push('Please provide a valid check-in date.')
    } else {
      data.checkIn = checkIn
    }
  } else {
    data.checkIn = null
  }

  const checkOut = typeof body.checkOut === 'string' ? body.checkOut.trim() : ''
  if (checkOut) {
    if (!isValidDateString(checkOut)) {
      errors.push('Please provide a valid check-out date.')
    } else {
      data.checkOut = checkOut
    }
  } else {
    data.checkOut = null
  }

  if (data.checkIn && data.checkOut && data.checkOut < data.checkIn) {
    errors.push('Check-out date cannot be before check-in date.')
  }

  if (body.guests !== undefined && body.guests !== null && String(body.guests).trim() !== '') {
    const guests = Number(body.guests)
    if (!Number.isInteger(guests) || guests < 1 || guests > 50) {
      errors.push('Please provide a valid number of guests.')
    } else {
      data.guests = guests
    }
  } else {
    data.guests = null
  }

  const interestedIn = typeof body.interestedIn === 'string' ? body.interestedIn.trim() : ''
  if (interestedIn) {
    if (!ALLOWED_INTERESTS.includes(interestedIn)) {
      errors.push('Please select a valid option for "Interested In".')
    } else {
      data.interestedIn = interestedIn
    }
  } else {
    data.interestedIn = null
  }

  const message = typeof body.message === 'string' ? body.message.trim() : ''
  if (message) {
    if (message.length > 2000) {
      errors.push('Message must be under 2000 characters.')
    } else {
      data.message = message
    }
  } else {
    data.message = null
  }

  return { errors, data }
}
