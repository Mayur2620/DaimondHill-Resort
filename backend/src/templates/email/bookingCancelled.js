import { escapeHtml } from '../../utils/htmlEscape.js'
import { formatEmailDate } from '../../utils/emailFormatters.js'
import { contactActionsRow, detailTable, eyebrow, heading, paragraph, renderEmailLayout, statusPill } from './layout.js'

// Sent to the guest when an admin changes a booking's status to "cancelled".
// Respectful, neutral wording — never invents a reason for the cancellation.
export function renderBookingCancelledEmail(booking, contact) {
  const subject = `Booking Request Update - Diamond Hill Resort - ${booking.bookingReference}`

  const bodyHtml = `
    ${eyebrow('Booking Request Update')}
    ${heading(`Hello ${escapeHtml(booking.guestName)},`)}
    ${paragraph(
      'Your booking request has been marked as cancelled. If you would like to discuss alternative dates or another stay option, please contact Diamond Hill Resort.',
    )}

    ${detailTable([
      { label: 'Booking Reference', value: escapeHtml(booking.bookingReference) },
      { label: 'Stay', value: escapeHtml(booking.stayName || '—') },
      { label: 'Requested Check-in', value: formatEmailDate(booking.checkIn) },
      { label: 'Requested Check-out', value: formatEmailDate(booking.checkOut) },
    ])}

    <div style="margin:0 0 20px;">${statusPill('Cancelled', 'cancelled')}</div>

    ${paragraph("We'd be glad to help you find another date or stay that works:")}
    ${contactActionsRow(contact)}
  `

  return {
    subject,
    html: renderEmailLayout({
      title: subject,
      previewText: `An update on your booking request ${booking.bookingReference}.`,
      bodyHtml,
    }),
  }
}
