import pool from '../config/db.js'
import { getMailFrom, getTransporter } from '../config/mailer.js'
import { renderBookingCancelledEmail } from '../templates/email/bookingCancelled.js'
import { renderBookingConfirmedEmail } from '../templates/email/bookingConfirmed.js'
import { renderBookingRequestGuestEmail } from '../templates/email/bookingRequestGuest.js'
import { renderNewBookingAdminEmail } from '../templates/email/newBookingAdmin.js'
import { fetchContactInfoWithDefaults } from '../utils/siteContentStore.js'

// Booking creation/status-update is the primary operation and must never be
// undone or blocked by email — every function below only ever logs on
// failure, it never throws back to the caller.

async function logEmail({ bookingId, emailType, recipient, status, errorMessage }) {
  try {
    await pool.query(
      `INSERT INTO email_logs (booking_id, email_type, recipient, status, error_message, sent_at)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        bookingId,
        emailType,
        recipient,
        status,
        errorMessage ? String(errorMessage).slice(0, 500) : null,
        status === 'sent' ? new Date() : null,
      ],
    )
  } catch (error) {
    // The email log is a convenience for the admin UI, not a source of
    // truth the booking flow depends on — never let a logging failure
    // cascade into anything user-visible.
    console.error('[email] Failed to write email log:', error.message)
  }
}

async function dispatchEmail({ bookingId, emailType, to, subject, html }) {
  if (!to) return

  const transporter = getTransporter()
  if (!transporter) {
    console.warn(`[email] Skipping ${emailType} for booking ${bookingId} — email is disabled or not configured.`)
    return
  }

  try {
    await transporter.sendMail({ from: getMailFrom(), to, subject, html })
    await logEmail({ bookingId, emailType, recipient: to, status: 'sent' })
  } catch (error) {
    // Never leak SMTP internals beyond a server log line — no stack trace,
    // no credentials (the error object from Nodemailer's auth/connection
    // failures does not include the password, only the failure reason).
    console.error(`[email] Failed to send "${emailType}" for booking ${bookingId}:`, error.message)
    await logEmail({ bookingId, emailType, recipient: to, status: 'failed', errorMessage: error.message })
  }
}

export async function sendBookingRequestGuestEmail(booking) {
  if (!booking.email) return
  const contact = await fetchContactInfoWithDefaults()
  const { subject, html } = renderBookingRequestGuestEmail(booking, contact)
  await dispatchEmail({ bookingId: booking.id, emailType: 'booking_request_guest', to: booking.email, subject, html })
}

export async function sendNewBookingAdminEmail(booking) {
  const adminEmail = (process.env.ADMIN_NOTIFICATION_EMAIL || '').trim()
  if (!adminEmail) return
  const { subject, html } = renderNewBookingAdminEmail(booking, { frontendUrl: process.env.FRONTEND_URL })
  await dispatchEmail({ bookingId: booking.id, emailType: 'booking_request_admin', to: adminEmail, subject, html })
}

export async function sendBookingConfirmedEmail(booking) {
  if (!booking.email) return
  const contact = await fetchContactInfoWithDefaults()
  const { subject, html } = renderBookingConfirmedEmail(booking, contact)
  await dispatchEmail({ bookingId: booking.id, emailType: 'booking_confirmed', to: booking.email, subject, html })
}

export async function sendBookingCancelledEmail(booking) {
  if (!booking.email) return
  const contact = await fetchContactInfoWithDefaults()
  const { subject, html } = renderBookingCancelledEmail(booking, contact)
  await dispatchEmail({ bookingId: booking.id, emailType: 'booking_cancelled', to: booking.email, subject, html })
}
