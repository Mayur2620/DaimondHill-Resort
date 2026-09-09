// e.g. "10 October 2026" — never a raw ISO date string in a guest-facing email.
export function formatEmailDate(value) {
  if (!value) return '—'
  const date = new Date(`${value}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

// e.g. "2 Adults, 1 Child" / "1 Adult"
export function formatGuestsSummary(adults, children) {
  const parts = [`${adults} Adult${adults === 1 ? '' : 's'}`]
  if (children > 0) parts.push(`${children} Child${children === 1 ? '' : 'ren'}`)
  return parts.join(', ')
}

// e.g. "₹4,500" (whole rupees) or "₹4,500.50" (only when there's a fraction)
// — proper Indian grouping via Intl.NumberFormat, never manual comma insertion.
export function formatCurrencyINR(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return null
  const numeric = Number(value)
  const isWhole = Number.isInteger(numeric)
  const formatted = new Intl.NumberFormat('en-IN', {
    minimumFractionDigits: isWhole ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(numeric)
  return `₹${formatted}`
}
