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
