import { escapeHtml } from '../../utils/htmlEscape.js'
import { formatCurrencyINR, formatEmailDate, formatGuestsSummary } from '../../utils/emailFormatters.js'
import { contactActionsRow, detailTable, eyebrow, heading, paragraph, renderEmailLayout, statusPill } from './layout.js'

// Sent to the guest when an admin changes a booking's status to "confirmed".
// Shows the ORIGINAL quoted estimate (the price snapshot taken at request
// time) — never recalculated against current Stay pricing, and never an
// invoice or payment instruction (no payment system exists yet).
export function renderBookingConfirmedEmail(booking, contact) {
  const subject = `Booking Confirmed - Diamond Hill Resort - ${booking.bookingReference}`

  const bodyHtml = `
    ${eyebrow('Booking Confirmed')}
    ${heading(`Hello ${escapeHtml(booking.guestName)},`)}
    ${paragraph('Your stay request has been confirmed by Diamond Hill Resort.')}

    ${detailTable([
      { label: 'Booking Reference', value: escapeHtml(booking.bookingReference) },
      { label: 'Stay', value: escapeHtml(booking.stayName || '—') },
      { label: 'Check-in', value: formatEmailDate(booking.checkIn) },
      { label: 'Check-out', value: formatEmailDate(booking.checkOut) },
      { label: 'Guests', value: formatGuestsSummary(booking.adults, booking.children) },
      { label: 'Estimated Stay Total', value: formatCurrencyINR(booking.quotedTotal) },
    ])}

    <div style="margin:0 0 20px;">${statusPill('Confirmed', 'confirmed')}</div>

    ${paragraph('We look forward to welcoming you to Diamond Hill Resort.')}

    ${paragraph('For directions or any questions before your stay:')}
    ${contactActionsRow(contact, { includeDirections: true })}
  `

  return {
    subject,
    html: renderEmailLayout({
      title: subject,
      previewText: `Your booking ${booking.bookingReference} at Diamond Hill Resort is confirmed.`,
      bodyHtml,
    }),
  }
}
