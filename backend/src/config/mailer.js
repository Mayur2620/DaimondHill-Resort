import nodemailer from 'nodemailer'

// Configuration is intentionally conditional — the API can run its
// database-backed features (including the booking system itself) whether or
// not SMTP has been set up. This mirrors isCloudinaryConfigured() /
// isGooglePlacesConfigured() elsewhere in config/.
export function isEmailConfigured() {
  if (process.env.EMAIL_ENABLED === 'false') return false
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD)
}

let transporter = null

// Built lazily (and cached) rather than at import time, so toggling
// EMAIL_ENABLED or fixing credentials only requires a restart, not a code
// change — and nothing here throws if SMTP is unset.
export function getTransporter() {
  if (!isEmailConfigured()) return null
  if (transporter) return transporter

  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    // true for implicit-TLS ports (typically 465); false lets Nodemailer
    // negotiate STARTTLS on the connection instead (typically 587/25).
    // No provider-specific logic — this works with any standard SMTP host.
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASSWORD,
    },
  })

  return transporter
}

export function getMailFrom() {
  const name = process.env.MAIL_FROM_NAME || 'Diamond Hill Resort'
  const email = process.env.MAIL_FROM_EMAIL || process.env.SMTP_USER || ''
  return email ? `"${name}" <${email}>` : name
}

// Called once at server startup (see server.js). Never rejects and never
// blocks the server from starting — a booking-request site is more useful
// online without email than not running at all.
export async function verifyMailer() {
  const activeTransporter = getTransporter()
  if (!activeTransporter) {
    console.warn('[email] Email notifications disabled/not configured. Booking system will continue without email notifications.')
    return false
  }

  try {
    await activeTransporter.verify()
    console.log('✔ Email service connected successfully.')
    return true
  } catch (error) {
    console.warn(
      '[email] Email service unavailable; booking system will continue without email notifications.',
      error.message,
    )
    return false
  }
}
