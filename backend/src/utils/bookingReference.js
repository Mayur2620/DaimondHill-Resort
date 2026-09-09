// Booking references are the customer-facing identifier — never a raw
// database ID. Format: DHR-YYYYMMDD-XXXX, e.g. DHR-20260908-X7K4.
// The random segment excludes visually-confusable characters (0/O, 1/I).
const RANDOM_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const RANDOM_LENGTH = 4

function randomSegment(length) {
  let result = ''
  for (let i = 0; i < length; i += 1) {
    result += RANDOM_CHARS[Math.floor(Math.random() * RANDOM_CHARS.length)]
  }
  return result
}

function todayDatePart() {
  const now = new Date()
  const year = now.getUTCFullYear()
  const month = String(now.getUTCMonth() + 1).padStart(2, '0')
  const day = String(now.getUTCDate()).padStart(2, '0')
  return `${year}${month}${day}`
}

export function generateBookingReference() {
  return `DHR-${todayDatePart()}-${randomSegment(RANDOM_LENGTH)}`
}
