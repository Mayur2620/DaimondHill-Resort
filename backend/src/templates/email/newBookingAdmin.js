import { escapeHtml } from '../../utils/htmlEscape.js'
import { formatCurrencyINR, formatEmailDate, formatGuestsSummary } from '../../utils/emailFormatters.js'
import { button, detailTable, eyebrow, heading, paragraph, renderEmailLayout } from './layout.js'

// Sent to the resort's admin inbox for every new public booking request.
// Internal email — no guest-facing "not confirmed" disclaimer needed here.
export function renderNewBookingAdminEmail(booking, { frontendUrl }) {
  const subject = `New Booking Request - ${booking.bookingReference}`

  const adminUrl = frontendUrl ? `${frontendUrl.replace(/\/+$/, '')}/admin/bookings/${booking.id}` : ''

  const bodyHtml = `
    ${eyebrow('New Booking Request')}
    ${heading(booking.bookingReference)}

    ${detailTable([
      { label: 'Guest Name', value: escapeHtml(booking.guestName) },
      { label: 'Mobile', value: escapeHtml(booking.mobile) },
      { label: 'Email', value: booking.email ? escapeHtml(booking.email) : '—' },
      { label: 'Stay', value: escapeHtml(booking.stayName || '—') },
      { label: 'Check-in', value: formatEmailDate(booking.checkIn) },
      { label: 'Check-out', value: formatEmailDate(booking.checkOut) },
      { label: 'Guests', value: formatGuestsSummary(booking.adults, booking.children) },
      { label: 'Estimated Stay Total', value: formatCurrencyINR(booking.quotedTotal) },
      { label: 'Special Request', value: booking.specialRequest ? escapeHtml(booking.specialRequest) : '—' },
    ])}

    ${adminUrl ? paragraph(`${button('View in Admin Dashboard', adminUrl, 'primary')}`) : ''}
  `

  return {
    subject,
    html: renderEmailLayout({
      title: subject,
      previewText: `New booking request from ${booking.guestName} — ${booking.bookingReference}`,
      bodyHtml,
    }),
  }
}
