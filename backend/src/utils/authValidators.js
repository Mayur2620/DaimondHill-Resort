const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Validates and normalizes an admin login submission.
 * Returns { errors: string[], data: object }.
 */
export function validateLoginInput(body = {}) {
  const errors = []
  const data = {}

  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
  if (!email) {
    errors.push('Please enter your email address.')
  } else if (email.length > 190 || !EMAIL_PATTERN.test(email)) {
    errors.push('Please enter a valid email address.')
  } else {
    data.email = email
  }

  const password = typeof body.password === 'string' ? body.password : ''
  if (!password) {
    errors.push('Please enter your password.')
  } else {
    data.password = password
  }

  return { errors, data }
}
