import { useEffect, useState } from 'react'
import { ArrowLeft, CheckCircle2, TriangleAlert, Users } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Breadcrumbs from '../components/Breadcrumbs/Breadcrumbs'
import SEO from '../components/SEO/SEO'
import { checkAvailability } from '../services/availabilityService'
import { getStayPrice } from '../services/pricingService'
import { getStayBySlug } from '../services/stayService'
import { optimizeCloudinaryUrl } from '../utils/cloudinaryImage'
import { formatCurrencyINR } from '../utils/formatCurrency'
import './StayDetailPage.css'

function getFromPriceLabel(stay) {
  if (!stay.pricingEnabled || stay.basePrice === null || stay.basePrice === undefined) {
    return 'Contact for Price'
  }
  const lowest = stay.weekendPrice !== null && stay.weekendPrice !== undefined
    ? Math.min(stay.basePrice, stay.weekendPrice)
    : stay.basePrice
  const unitLabel = stay.priceUnit === 'per_night' || !stay.priceUnit ? 'night' : stay.priceUnit.replace('per_', '')
  return `From ${formatCurrencyINR(lowest)} / ${unitLabel}`
}

function getTodayIso() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10)
}

function addDaysIso(dateStr, days) {
  const date = new Date(`${dateStr}T00:00:00`)
  date.setDate(date.getDate() + days)
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10)
}

function StayDetailPage() {
  const { slug } = useParams()
  const [stay, setStay] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [notFound, setNotFound] = useState(false)

  const today = getTodayIso()
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  // idle | checking | done | error
  const [checkStatus, setCheckStatus] = useState('idle')
  const [checkError, setCheckError] = useState('')
  const [checkResult, setCheckResult] = useState(null)

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError('')
      setNotFound(false)
      try {
        const data = await getStayBySlug(slug)
        if (!cancelled) setStay(data)
      } catch (err) {
        if (cancelled) return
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
  }, [slug])

  const handleCheckInChange = (value) => {
    setCheckIn(value)
    if (checkOut && checkOut <= value) setCheckOut('')
    setCheckStatus('idle')
    setCheckResult(null)
  }

  const handleCheckOutChange = (value) => {
    setCheckOut(value)
    setCheckStatus('idle')
    setCheckResult(null)
  }

  const handleCheckAvailability = async (event) => {
    event.preventDefault()
    if (!checkIn || !checkOut || checkOut <= checkIn) {
      setCheckStatus('error')
      setCheckError('Please select a valid check-in and check-out date.')
      return
    }

    setCheckStatus('checking')
    setCheckError('')
    try {
      const [availability, pricing] = await Promise.all([
        checkAvailability({ stayId: stay.id, checkIn, checkOut }),
        getStayPrice({ stayId: stay.id, checkIn, checkOut }).catch(() => ({ pricingAvailable: false })),
      ])
      setCheckResult({ availability, pricing })
      setCheckStatus('done')
    } catch (err) {
      setCheckStatus('error')
      setCheckError(err.message || 'Unable to check availability right now.')
    }
  }

  if (isLoading) {
    return (
      <section className="stay-detail">
        <div className="container">
          <div className="stay-detail__state">
            <p>Loading stay information…</p>
          </div>
        </div>
      </section>
    )
  }

  if (notFound) {
    return (
      <section className="stay-detail">
        <SEO title="Stay Not Found | Diamond Hill Resort Koyana" noindex path={`/stay/${slug}`} />
        <div className="container">
          <div className="stay-detail__state">
            <span className="eyebrow">Stay Not Found</span>
            <h1 className="stay-detail__state-heading">We couldn&apos;t find that stay</h1>
            <p>
              This stay may no longer be available. Explore our other stays or contact us for
              availability.
            </p>
            <div className="stay-detail__state-actions">
              <Link to="/stay" className="btn btn-primary">
                View All Stays
              </Link>
              <Link to="/contact" className="btn btn-outline">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  if (error || !stay) {
    return (
      <section className="stay-detail">
        <div className="container">
          <div className="stay-detail__state">
            <p>Unable to load stay information right now.</p>
            <Link to="/contact" className="btn btn-outline">
              Contact Us
            </Link>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="stay-detail">
      <SEO
        title={`${stay.name} | Diamond Hill Resort Koyana`}
        description={
          stay.shortDescription || `${stay.name} at Diamond Hill Resort, Koyana — check availability and request your stay.`
        }
        path={`/stay/${stay.slug}`}
        ogImage={stay.featuredImage ? optimizeCloudinaryUrl(stay.featuredImage, { width: 1200 }) : undefined}
      />
      <div className="container">
        <Link to="/stay" className="stay-detail__back">
          <ArrowLeft size={16} strokeWidth={1.75} />
          Back to All Stays
        </Link>

        <Breadcrumbs
          items={[
            { name: 'Home', path: '/' },
            { name: 'Stay', path: '/stay' },
            { name: stay.name, path: `/stay/${stay.slug}` },
          ]}
        />

        <div className="stay-detail__grid">
          <div className="stay-detail__media">
            {stay.featuredImage && (
              <img
                src={optimizeCloudinaryUrl(stay.featuredImage, { width: 1200 })}
                alt={`${stay.name} at Diamond Hill Resort`}
              />
            )}
          </div>

          <div className="stay-detail__content">
            {stay.stayType && <span className="eyebrow">{stay.stayType}</span>}
            <h1 className="stay-detail__heading">{stay.name}</h1>

            {stay.guestCapacity && (
              <span className="stay-detail__guests">
                <Users size={16} strokeWidth={1.5} />
                {stay.guestCapacity} Guests
              </span>
            )}

            {stay.shortDescription && (
              <p className="stay-detail__short-description">{stay.shortDescription}</p>
            )}

            {stay.description && <p className="stay-detail__description">{stay.description}</p>}

            <div className="stay-detail__availability">
              <h2 className="stay-detail__availability-title">Check Availability</h2>
              <form className="stay-detail__availability-form" onSubmit={handleCheckAvailability}>
                <div className="stay-detail__availability-fields">
                  <div className="form-field">
                    <label htmlFor="stay-detail-check-in">Check-in</label>
                    <input
                      type="date"
                      id="stay-detail-check-in"
                      min={today}
                      value={checkIn}
                      onChange={(event) => handleCheckInChange(event.target.value)}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="stay-detail-check-out">Check-out</label>
                    <input
                      type="date"
                      id="stay-detail-check-out"
                      min={checkIn ? addDaysIso(checkIn, 1) : today}
                      value={checkOut}
                      onChange={(event) => handleCheckOutChange(event.target.value)}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn btn-outline stay-detail__availability-submit"
                  disabled={checkStatus === 'checking'}
                >
                  {checkStatus === 'checking' ? 'Checking...' : 'Check Availability & Price'}
                </button>
              </form>

              {checkStatus === 'done' && checkResult && checkResult.availability.inventoryManaged && !checkResult.availability.available && (
                <p className="stay-detail__availability-status stay-detail__availability-status--unavailable">
                  <TriangleAlert size={15} strokeWidth={1.75} />
                  Not Available For Selected Dates. Try different dates or request anyway.
                </p>
              )}

              {checkStatus === 'done' && checkResult && checkResult.availability.available !== false && (
                <div className="stay-detail__check-result stay-detail__check-result--available">
                  {checkResult.availability.inventoryManaged ? (
                    <p className="stay-detail__availability-status stay-detail__availability-status--available">
                      <CheckCircle2 size={15} strokeWidth={1.75} />
                      Available for your selected dates — {checkResult.availability.nights} night
                      {checkResult.availability.nights === 1 ? '' : 's'}.
                    </p>
                  ) : (
                    <p className="stay-detail__availability-status stay-detail__availability-status--contact">
                      {checkResult.availability.message || 'Please contact Diamond Hill Resort to confirm availability.'}
                    </p>
                  )}
                  {checkResult.pricing?.pricingAvailable ? (
                    <p className="stay-detail__estimated-total">
                      Estimated Stay Total: <strong>{formatCurrencyINR(checkResult.pricing.estimatedTotal)}</strong>
                    </p>
                  ) : (
                    <p className="stay-detail__estimated-total stay-detail__estimated-total--muted">
                      Contact for Price
                    </p>
                  )}
                </div>
              )}

              {checkStatus === 'error' && (
                <p className="stay-detail__availability-status stay-detail__availability-status--error">
                  {checkError}
                </p>
              )}
            </div>

            <span className="stay-detail__price">{getFromPriceLabel(stay)}</span>

            <div className="stay-detail__actions">
              <Link
                to={
                  checkIn && checkOut
                    ? `/booking?stay=${stay.slug}&checkIn=${checkIn}&checkOut=${checkOut}`
                    : `/booking?stay=${stay.slug}`
                }
                className="btn btn-primary"
              >
                Request This Stay
              </Link>
              <Link to="/stay" className="btn btn-outline">
                View All Stays
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default StayDetailPage
