'use client'

import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { bookingWidget } from '@/lib/content'
import { contactInfo, buildWhatsappLink } from '@/lib/contact'

// There's no in-house booking/enquiry system here — submitting this widget
// just redirects to the resort's WhatsApp with the chosen dates and guest
// count pre-filled, so the team can confirm availability directly.
export default function BookingWidget() {
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(2)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const lines = [`Hi ${contactInfo.resortName}, I'd like to plan a stay.`]
    if (checkIn) lines.push(`Check-in: ${checkIn}`)
    if (checkOut) lines.push(`Check-out: ${checkOut}`)
    lines.push(`Guests: ${guests}`)
    const link = buildWhatsappLink(contactInfo.whatsappNumber, lines.join('\n'))
    window.open(link, '_blank', 'noopener,noreferrer')
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="relative z-10 mx-auto -mt-16 flex w-full max-w-content flex-col gap-6 rounded-2xl bg-white px-6 py-8 shadow-[0_24px_60px_-20px_rgba(22,53,45,0.35)] sm:px-10 md:-mt-14 md:flex-row md:items-center md:justify-between"
    >
      <div>
        <p className="label-caps">{bookingWidget.eyebrow}</p>
        <p className="mt-1 font-display text-2xl text-forest">{bookingWidget.heading}</p>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-6">
        <label className="flex flex-col gap-1">
          <span className="text-xs text-muted">Check-in</span>
          <input
            type="date"
            value={checkIn}
            onChange={(e) => setCheckIn(e.target.value)}
            className="w-full rounded-md border border-line bg-cream/60 px-3 py-2.5 text-sm text-ink focus:border-forest focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs text-muted">Check-out</span>
          <input
            type="date"
            value={checkOut}
            onChange={(e) => setCheckOut(e.target.value)}
            className="w-full rounded-md border border-line bg-cream/60 px-3 py-2.5 text-sm text-ink focus:border-forest focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1 sm:col-span-2 md:col-span-1">
          <span className="text-xs text-muted">Guests</span>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            className="w-full rounded-md border border-line bg-cream/60 px-3 py-2.5 text-sm text-ink focus:border-forest focus:outline-none"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n} {n === 1 ? 'guest' : 'guests'}
              </option>
            ))}
          </select>
        </label>
      </div>

      <button
        type="submit"
        className="flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-md bg-forest px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-forest-soft md:w-auto"
      >
        <MessageCircle className="h-4 w-4" />
        {bookingWidget.ctaLabel}
      </button>
    </form>
  )
}
