import { useEffect, useState } from 'react'
import { ArrowLeft, Mail, MessageCircle, Phone } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import StatusBadge from '../../components/admin/StatusBadge'
import { useAdminAuth } from '../../context/useAdminAuth'
import { getBooking, updateBookingNotes, updateBookingStatus } from '../../services/adminApi'
import { checkAvailability } from '../../services/availabilityService'
import { formatAdminDate } from '../../utils/adminFormatters'
import { formatCurrencyINR } from '../../utils/formatCurrency'
import './AdminBookingDetail.css'

const STATUS_OPTIONS = ['pending', 'contacted', 'confirmed', 'checked_in', 'checked_out', 'cancelled']

const EMAIL_TYPE_LABELS = {
  booking_request_guest: 'Booking request email',
  booking_request_admin: 'Admin notification',
  booking_confirmed: 'Booking confirmation',
  booking_cancelled: 'Cancellation email',
}

function statusLabel(status) {
  return status
    .split('_')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

function buildWhatsAppLink(mobile, guestName, reference) {
  const digits = String(mobile || '').replace(/\D/g, '')
  const withCountryCode = digits.length === 10 ? `91${digits}` : digits
  const message = `Hello ${guestName}, this is Diamond Hill Resort regarding your booking request ${reference}.`
  return `https://wa.me/${withCountryCode}?text=${encodeURIComponent(message)}`
}

function buildCallLink(mobile) {
  const digits = String(mobile || '').replace(/\D/g, '')
  const withCountryCode = digits.length === 10 ? `91${digits}` : digits
  return `tel:+${withCountryCode}`
}

function AdminBookingDetail() {
  const { id } = useParams()
  const { logout } = useAdminAuth()
  const [booking, setBooking] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [savingStatus, setSavingStatus] = useState(null)
  const [statusMessage, setStatusMessage] = useState('')

  const [notesDraft, setNotesDraft] = useState('')
  const [isSavingNotes, setIsSavingNotes] = useState(false)
  const [notesMessage, setNotesMessage] = useState('')

  const [availabilityInfo, setAvailabilityInfo] = useState(null)
  const [isCheckingAvailability, setIsCheckingAvailability] = useState(false)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError('')
      setNotFound(false)
      try {
        const data = await getBooking(id)
        if (!cancelled) {
          setBooking(data)
          setNotesDraft(data.adminNotes || '')
        }
      } catch (err) {
        if (cancelled) return
        if (err.status === 401) {
          logout()
          return
        }
        if (err.status === 404) {
          setNotFound(true)
        } else {
          setError(err.message)
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [id, logout])

  // Read-only, informational — the authoritative check happens server-side
  // (inside a transaction) the moment the admin actually clicks Confirm.
  useEffect(() => {
    if (!booking) return undefined
    let cancelled = false

    async function loadAvailability() {
      setIsCheckingAvailability(true)
      try {
        const data = await checkAvailability({
          stayId: booking.stayId,
          checkIn: booking.checkIn,
          checkOut: booking.checkOut,
        })
        if (!cancelled) setAvailabilityInfo(data)
      } catch {
        if (!cancelled) setAvailabilityInfo(null)
      } finally {
        if (!cancelled) setIsCheckingAvailability(false)
      }
    }

    loadAvailability()
    return () => {
      cancelled = true
    }
    // Only re-check when the relevant dates/stay change, not on every
    // booking update (e.g. editing admin notes) — booking itself is
    // intentionally left out of this dependency list.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [booking?.stayId, booking?.checkIn, booking?.checkOut])

  const handleStatusChange = async (newStatus) => {
    if (!booking || newStatus === booking.status) return
    setSavingStatus(newStatus)
    setError('')
    setStatusMessage('')
    try {
      const updated = await updateBookingStatus(booking.id, newStatus)
      setBooking(updated)
      setStatusMessage('Status updated.')
      setTimeout(() => setStatusMessage(''), 2500)
    } catch (err) {
      if (err.status === 401) {
        logout()
        return
      }
      setError(err.message)
    } finally {
      setSavingStatus(null)
    }
  }

  const handleSaveNotes = async () => {
    if (!booking) return
    setIsSavingNotes(true)
    setError('')
    setNotesMessage('')
    try {
      const updated = await updateBookingNotes(booking.id, notesDraft.trim())
      setBooking(updated)
      setNotesDraft(updated.adminNotes || '')
      setNotesMessage('Notes saved.')
      setTimeout(() => setNotesMessage(''), 2500)
    } catch (err) {
      if (err.status === 401) {
        logout()
        return
      }
      setError(err.message)
    } finally {
      setIsSavingNotes(false)
    }
  }

  if (isLoading) {
    return (
      <div>
        <BackLink />
        <div className="admin-state">
          <div className="admin-spinner" aria-hidden="true" />
          <p>Loading booking…</p>
        </div>
      </div>
    )
  }

  if (notFound) {
    return (
      <div>
        <BackLink />
        <div className="admin-state">
          <p className="admin-state__title">Booking not found.</p>
          <p>This booking may have been removed, or the link is incorrect.</p>
        </div>
      </div>
    )
  }

  if (!booking) {
    return (
      <div>
        <BackLink />
        {error && <p className="admin-error-banner">{error}</p>}
      </div>
    )
  }

  return (
    <div>
      <BackLink />

      <div className="admin-page-header">
        <div>
          <h1>{booking.bookingReference}</h1>
          <p>Received {formatAdminDate(booking.createdAt)}</p>
        </div>
        <StatusBadge status={booking.status} />
      </div>

      {error && <p className="admin-error-banner">{error}</p>}

      <div className="admin-detail-grid">
        <div className="admin-detail-main">
          <section className="admin-detail-card">
            <h2>Booking Information</h2>
            <dl className="admin-detail-list">
              <div>
                <dt>Reference</dt>
                <dd>{booking.bookingReference}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <StatusBadge status={booking.status} />
                </dd>
              </div>
              <div>
                <dt>Date Received</dt>
                <dd>{formatAdminDate(booking.createdAt)}</dd>
              </div>
            </dl>
          </section>

          <section className="admin-detail-card">
            <h2>Guest Information</h2>
            <dl className="admin-detail-list">
              <div>
                <dt>Name</dt>
                <dd>{booking.guestName}</dd>
              </div>
              <div>
                <dt>Mobile</dt>
                <dd>{booking.mobile}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{booking.email || '—'}</dd>
              </div>
            </dl>
          </section>

          <section className="admin-detail-card">
            <h2>Stay Information</h2>
            <dl className="admin-detail-list">
              <div>
                <dt>Stay</dt>
                <dd>{booking.stayName || '—'}</dd>
              </div>
              <div>
                <dt>Check-in</dt>
                <dd>{formatAdminDate(booking.checkIn)}</dd>
              </div>
              <div>
                <dt>Check-out</dt>
                <dd>{formatAdminDate(booking.checkOut)}</dd>
              </div>
              <div>
                <dt>Adults</dt>
                <dd>{booking.adults}</dd>
              </div>
              <div>
                <dt>Children</dt>
                <dd>{booking.children}</dd>
              </div>
              <div>
                <dt>Total Guests</dt>
                <dd>{booking.totalGuests}</dd>
              </div>
            </dl>
          </section>

          <section className="admin-detail-card">
            <h2>Price at Request</h2>
            {booking.quotedTotal !== null ? (
              <>
                <dl className="admin-detail-list">
                  <div>
                    <dt>Subtotal</dt>
                    <dd>{formatCurrencyINR(booking.quotedSubtotal)}</dd>
                  </div>
                  <div>
                    <dt>Tax</dt>
                    <dd>{formatCurrencyINR(booking.quotedTax)}</dd>
                  </div>
                  <div>
                    <dt>Estimated Total</dt>
                    <dd>{formatCurrencyINR(booking.quotedTotal)}</dd>
                  </div>
                  <div>
                    <dt>Currency</dt>
                    <dd>{booking.quotedCurrency}</dd>
                  </div>
                </dl>
                <p className="admin-detail-hint">
                  This is a historical snapshot from when the request was made — it does not change if
                  pricing is updated later.
                </p>
              </>
            ) : (
              <p className="admin-detail-message admin-detail-message--empty">
                Pricing was not available for this stay at the time of request.
              </p>
            )}
          </section>

          <section className="admin-detail-card">
            <h2>Availability</h2>
            {isCheckingAvailability && <p className="admin-detail-hint">Checking…</p>}
            {!isCheckingAvailability && availabilityInfo && availabilityInfo.inventoryManaged === false && (
              <p className="admin-detail-message">Inventory Not Managed for this stay.</p>
            )}
            {!isCheckingAvailability && availabilityInfo && availabilityInfo.inventoryManaged && (
              <p
                className={`admin-availability-status ${
                  availabilityInfo.available
                    ? 'admin-availability-status--available'
                    : 'admin-availability-status--unavailable'
                }`}
              >
                {availabilityInfo.available ? 'Currently Available' : 'No Longer Available'} for these dates.
              </p>
            )}
            {!isCheckingAvailability && !availabilityInfo && (
              <p className="admin-detail-message admin-detail-message--empty">
                Unable to check availability right now.
              </p>
            )}
          </section>

          <section className="admin-detail-card">
            <h2>Special Request</h2>
            {booking.specialRequest ? (
              <p className="admin-detail-message">{booking.specialRequest}</p>
            ) : (
              <p className="admin-detail-message admin-detail-message--empty">No special request provided.</p>
            )}
          </section>
        </div>

        <div className="admin-detail-side">
          <section className="admin-detail-card">
            <h2>Update Status</h2>
            <div className="admin-status-buttons">
              {STATUS_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`admin-status-buttons__item admin-status-buttons__item--${option} ${
                    booking.status === option ? 'admin-status-buttons__item--current' : ''
                  }`}
                  disabled={savingStatus !== null || booking.status === option}
                  onClick={() => handleStatusChange(option)}
                >
                  {savingStatus === option ? 'Saving…' : statusLabel(option)}
                </button>
              ))}
            </div>
            {statusMessage && <p className="admin-success-banner">{statusMessage}</p>}
          </section>

          <section className="admin-detail-card">
            <h2>Admin Notes</h2>
            <p className="admin-detail-hint">Private — never shown to guests or on any public page.</p>
            <textarea
              className="admin-notes-textarea"
              rows={5}
              value={notesDraft}
              onChange={(event) => setNotesDraft(event.target.value)}
              placeholder="e.g. Guest confirmed over phone, requested late check-in."
            />
            <button
              type="button"
              className="admin-btn admin-btn--primary admin-notes-save"
              disabled={isSavingNotes || notesDraft.trim() === (booking.adminNotes || '')}
              onClick={handleSaveNotes}
            >
              {isSavingNotes ? 'Saving...' : 'Save Notes'}
            </button>
            {notesMessage && <p className="admin-success-banner">{notesMessage}</p>}
          </section>

          <section className="admin-detail-card">
            <h2>Contact Guest</h2>
            <div className="admin-contact-actions">
              {booking.mobile && (
                <a href={buildCallLink(booking.mobile)} className="admin-btn admin-btn--outline">
                  <Phone size={16} strokeWidth={1.5} />
                  Call Guest
                </a>
              )}
              {booking.mobile && (
                <a
                  href={buildWhatsAppLink(booking.mobile, booking.guestName, booking.bookingReference)}
                  target="_blank"
                  rel="noreferrer"
                  className="admin-btn admin-btn--outline"
                >
                  <MessageCircle size={16} strokeWidth={1.5} />
                  WhatsApp Guest
                </a>
              )}
              {booking.email && (
                <a href={`mailto:${booking.email}`} className="admin-btn admin-btn--outline">
                  <Mail size={16} strokeWidth={1.5} />
                  Email Guest
                </a>
              )}
            </div>
          </section>

          {booking.emailLogs?.length > 0 && (
            <section className="admin-detail-card">
              <h2>Email Activity</h2>
              <ul className="email-activity-list">
                {booking.emailLogs.map((log, index) => (
                  <li className="email-activity-item" key={`${log.emailType}-${index}`}>
                    <span className="email-activity-item__label">
                      {EMAIL_TYPE_LABELS[log.emailType] || log.emailType}
                    </span>
                    <span
                      className={`email-activity-item__status email-activity-item__status--${log.status}`}
                    >
                      {log.status === 'sent' ? 'Sent' : 'Delivery failed'}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}

function BackLink() {
  return (
    <Link to="/admin/bookings" className="admin-back-link">
      <ArrowLeft size={16} strokeWidth={1.75} />
      Back to Bookings
    </Link>
  )
}

export default AdminBookingDetail
