import { useEffect, useState } from 'react'
import { ArrowLeft, Mail, MessageCircle, Phone } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import StatusBadge from '../../components/admin/StatusBadge'
import { useAdminAuth } from '../../context/useAdminAuth'
import { getEnquiryById, updateEnquiryStatus } from '../../services/adminApi'
import { formatAdminDate } from '../../utils/adminFormatters'
import './AdminEnquiryDetail.css'

const STATUS_OPTIONS = ['new', 'contacted', 'confirmed', 'closed']

function buildWhatsAppLink(mobile, name) {
  const digits = String(mobile || '').replace(/\D/g, '')
  const withCountryCode = digits.length === 10 ? `91${digits}` : digits
  const message = `Hello ${name}, this is Diamond Hill Resort regarding your enquiry.`
  return `https://wa.me/${withCountryCode}?text=${encodeURIComponent(message)}`
}

function buildCallLink(mobile) {
  const digits = String(mobile || '').replace(/\D/g, '')
  const withCountryCode = digits.length === 10 ? `91${digits}` : digits
  return `tel:+${withCountryCode}`
}

function AdminEnquiryDetail() {
  const { id } = useParams()
  const { logout } = useAdminAuth()
  const [enquiry, setEnquiry] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)
  const [savingStatus, setSavingStatus] = useState(null)
  const [statusMessage, setStatusMessage] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError('')
      setNotFound(false)
      try {
        const data = await getEnquiryById(id)
        if (!cancelled) setEnquiry(data)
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

  const handleStatusChange = async (newStatus) => {
    if (!enquiry || newStatus === enquiry.status) return
    setSavingStatus(newStatus)
    setError('')
    setStatusMessage('')
    try {
      const updated = await updateEnquiryStatus(enquiry.id, newStatus)
      setEnquiry(updated)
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

  if (isLoading) {
    return (
      <div>
        <BackLink />
        <div className="admin-state">
          <div className="admin-spinner" aria-hidden="true" />
          <p>Loading enquiry…</p>
        </div>
      </div>
    )
  }

  if (notFound) {
    return (
      <div>
        <BackLink />
        <div className="admin-state">
          <p className="admin-state__title">Enquiry not found.</p>
          <p>This enquiry may have been removed, or the link is incorrect.</p>
        </div>
      </div>
    )
  }

  if (!enquiry) {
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
          <h1>Enquiry #{enquiry.id}</h1>
          <p>Received {formatAdminDate(enquiry.createdAt)}</p>
        </div>
        <StatusBadge status={enquiry.status} />
      </div>

      {error && <p className="admin-error-banner">{error}</p>}

      <div className="admin-detail-grid">
        <div className="admin-detail-main">
          <section className="admin-detail-card">
            <h2>Guest Information</h2>
            <dl className="admin-detail-list">
              <div>
                <dt>Name</dt>
                <dd>{enquiry.name}</dd>
              </div>
              <div>
                <dt>Mobile</dt>
                <dd>{enquiry.mobile}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{enquiry.email || '—'}</dd>
              </div>
            </dl>
          </section>

          <section className="admin-detail-card">
            <h2>Visit Information</h2>
            <dl className="admin-detail-list">
              <div>
                <dt>Check-in</dt>
                <dd>{formatAdminDate(enquiry.checkIn)}</dd>
              </div>
              <div>
                <dt>Check-out</dt>
                <dd>{formatAdminDate(enquiry.checkOut)}</dd>
              </div>
              <div>
                <dt>Guests</dt>
                <dd>{enquiry.guests ?? '—'}</dd>
              </div>
              <div>
                <dt>Interested In</dt>
                <dd>{enquiry.interestedIn || '—'}</dd>
              </div>
            </dl>
          </section>

          <section className="admin-detail-card">
            <h2>Message</h2>
            {enquiry.message ? (
              <p className="admin-detail-message">{enquiry.message}</p>
            ) : (
              <p className="admin-detail-message admin-detail-message--empty">
                No message provided.
              </p>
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
                    enquiry.status === option ? 'admin-status-buttons__item--current' : ''
                  }`}
                  disabled={savingStatus !== null || enquiry.status === option}
                  onClick={() => handleStatusChange(option)}
                >
                  {savingStatus === option ? 'Saving…' : option.charAt(0).toUpperCase() + option.slice(1)}
                </button>
              ))}
            </div>
            {statusMessage && <p className="admin-success-banner">{statusMessage}</p>}
          </section>

          <section className="admin-detail-card">
            <h2>Contact Guest</h2>
            <div className="admin-contact-actions">
              {enquiry.mobile && (
                <a href={buildCallLink(enquiry.mobile)} className="admin-btn admin-btn--outline">
                  <Phone size={16} strokeWidth={1.5} />
                  Call Guest
                </a>
              )}
              {enquiry.mobile && (
                <a
                  href={buildWhatsAppLink(enquiry.mobile, enquiry.name)}
                  target="_blank"
                  rel="noreferrer"
                  className="admin-btn admin-btn--outline"
                >
                  <MessageCircle size={16} strokeWidth={1.5} />
                  WhatsApp Guest
                </a>
              )}
              {enquiry.email && (
                <a href={`mailto:${enquiry.email}`} className="admin-btn admin-btn--outline">
                  <Mail size={16} strokeWidth={1.5} />
                  Email Guest
                </a>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

function BackLink() {
  return (
    <Link to="/admin/enquiries" className="admin-back-link">
      <ArrowLeft size={16} strokeWidth={1.75} />
      Back to Enquiries
    </Link>
  )
}

export default AdminEnquiryDetail
