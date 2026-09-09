const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function isValidDateString(value) {
  if (!DATE_PATTERN.test(value)) return false
  return !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime())
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

/**
 * Validates and normalizes an admin seasonal/special rate create/update
 * submission (stay_rate_overrides). Returns { errors, data }.
 */
export function validateStayRateInput(body = {}) {
  const errors = []
  const data = {}

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  if (!name) {
    errors.push('Rate name is required.')
  } else if (name.length > 150) {
    errors.push('Rate name must be under 150 characters.')
  } else {
    data.name = name
  }

  const startDate = typeof body.startDate === 'string' ? body.startDate.trim() : ''
  if (!startDate || !isValidDateString(startDate)) {
    errors.push('A valid start date is required.')
  } else {
    data.startDate = startDate
  }

  const endDate = typeof body.endDate === 'string' ? body.endDate.trim() : ''
  if (!endDate || !isValidDateString(endDate)) {
    errors.push('A valid end date is required.')
  } else {
    data.endDate = endDate
  }

  if (data.startDate && data.endDate && data.endDate < data.startDate) {
    errors.push('End date must be on or after the start date.')
  }

  const nightlyPrice = Number(body.nightlyPrice)
  if (!Number.isFinite(nightlyPrice) || nightlyPrice <= 0) {
    errors.push('Nightly price must be a positive number.')
  } else {
    data.nightlyPrice = roundMoney(nightlyPrice)
  }

  if (body.priority !== undefined && body.priority !== null && String(body.priority).trim() !== '') {
    const priority = Number(body.priority)
    if (!Number.isInteger(priority)) {
      errors.push('Priority must be a whole number.')
    } else {
      data.priority = priority
    }
  } else {
    data.priority = 0
  }

  data.isActive = body.isActive === undefined ? true : Boolean(body.isActive)

  return { errors, data }
}
