const STATUS_LABELS = {
  new: 'New',
  contacted: 'Contacted',
  confirmed: 'Confirmed',
  closed: 'Closed',
  // Booking-specific statuses (pending/contacted/confirmed/checked_in/checked_out/cancelled)
  pending: 'Pending',
  checked_in: 'Checked In',
  checked_out: 'Checked Out',
  cancelled: 'Cancelled',
}

export function formatStatusLabel(status) {
  return STATUS_LABELS[status] || status
}

// e.g. "07 Sep 2026" — no raw ISO timestamps shown to the admin.
export function formatAdminDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}
