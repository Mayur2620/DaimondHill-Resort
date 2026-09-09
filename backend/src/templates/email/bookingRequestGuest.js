import { escapeHtml } from '../../utils/htmlEscape.js'
import { formatCurrencyINR, formatEmailDate, formatGuestsSummary } from '../../utils/emailFormatters.js'
import { contactActionsRow, detailTable, eyebrow, heading, notice, paragraph, renderEmailLayout, statusPill } from './layout.js'

// Sent to the guest immediately after a successful public booking request —
// acknowledges receipt only. Never claims the stay is confirmed.
export function renderBookingRequestGuestEmail(booking, contact) {
  const subject = `Booking Request Received - Diamond Hill Resort - ${booking.bookingReference}`

  const bodyHtml = `
    ${eyebrow('Booking Request Received')}
    ${heading(`Hello ${escapeHtml(booking.guestName)},`)}
    ${paragraph('Thank you for choosing Diamond Hill Resort. We have received your stay request.')}

    ${detailTable([
      { label: 'Booking Reference', value: escapeHtml(booking.bookingReference) },
      { label: 'Stay', value: escapeHtml(booking.stayName || '—') },
      { label: 'Check-in', value: formatEmailDate(booking.checkIn) },
      { label: 'Check-out', value: formatEmailDate(booking.checkOut) },
      { label: 'Guests', value: formatGuestsSummary(booking.adults, booking.children) },
      { label: 'Estimated Stay Total', value: formatCurrencyINR(booking.quotedTotal) },
    ])}

    <div style="margin:0 0 20px;">${statusPill('Pending Confirmation', 'pending')}</div>

    ${notice('Your booking is not confirmed yet. Our team will contact you after checking availability. Final amount and availability will be confirmed by Diamond Hill Resort.')}

    ${paragraph('If you have any questions in the meantime, reach us directly:')}
    ${contactActionsRow(contact)}
  `

  return {
    subject,
    html: renderEmailLayout({
      title: subject,
      previewText: `We've received your booking request ${booking.bookingReference} — pending confirmation.`,
      bodyHtml,
    }),
  }
}
