import { useEffect, useMemo, useState } from 'react'
import { CheckCircle2, Loader2, MessageCircle, TriangleAlert, Users } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import PageHero from '../components/PageHero/PageHero'
import SEO from '../components/SEO/SEO'
import { useSiteContent } from '../context/useSiteContent'
import { buildWhatsappLink } from '../data/contact'
import { checkAvailability } from '../services/availabilityService'
import { createBooking } from '../services/bookingService'
import { getStayPrice } from '../services/pricingService'
import { getStays } from '../services/stayService'
import { formatCurrencyINR } from '../utils/formatCurrency'
import './BookingPage.css'

const mobilePattern = /^[6-9]\d{9}$/
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const initialFormState = {
  stayId: '',
  checkIn: '',
  checkOut: '',
  adults: '1',
  children: '',
  guestName: '',
  mobile: '',
  email: '',
  specialRequest: '',
}

function getTodayIso() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10)
}

function addDaysIso(dateStr, days) {
  const date = new Date(`${dateStr}T00:00:00`)
  date.setDate(date.getDate() + days)
  // toISOString() converts to UTC, which rolls the date back a day for any
  // timezone ahead of UTC (e.g. IST, UTC+5:30) unless we compensate first —
  // same trick getTodayIso() above already relies on.
  const offset = date.getTimezoneOffset()
  return new Date(date.getTime() - offset * 60000).toISOString().slice(0, 10)
}

// Accepts common ways people type an Indian mobile number (with +91, 91, or a
// leading 0) and normalizes down to the plain 10 digits before validating.
function normalizeMobile(raw) {
  let digits = raw.replace(/\D/g, '')
  if (digits.length === 12 && digits.startsWith('91')) {
    digits = digits.slice(2)
  } else if (digits.length === 11 && digits.startsWith('0')) {
    digits = digits.slice(1)
  }
  return digits
}

function formatDisplayDate(value) {
  if (!value) return '—'
  const date = new Date(`${value}T00:00:00`)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
}

function validateForm(values, stays, today) {
  const errors = {}

  if (!values.stayId) {
    errors.stayId = 'Please select a stay.'
  }

  if (!values.checkIn) {
    errors.checkIn = 'Please select a check-in date.'
  } else if (values.checkIn < today) {
    errors.checkIn = 'Check-in date cannot be in the past.'
  }

  if (!values.checkOut) {
    errors.checkOut = 'Please select a check-out date.'
  } else if (values.checkIn && values.checkOut <= values.checkIn) {
    errors.checkOut = 'Check-out date must be after check-in date.'
  }

  const adults = Number(values.adults)
  if (values.adults === '' || !Number.isInteger(adults) || adults < 1) {
    errors.adults = 'At least 1 adult is required.'
  }

  const children = values.children === '' ? 0 : Number(values.children)
  if (values.children !== '' && (!Number.isInteger(children) || children < 0)) {
    errors.children = 'Children must be 0 or more.'
  }

  const selectedStay = stays.find((stay) => String(stay.id) === String(values.stayId))
  if (
    selectedStay?.guestCapacity &&
    !errors.adults &&
    !errors.children &&
    adults + children > selectedStay.guestCapacity
  ) {
    errors.guests = `This stay accommodates up to ${selectedStay.guestCapacity} guests. Please adjust your guest count or choose another stay.`
  }

  if (!values.guestName.trim()) {
    errors.guestName = 'Please enter your full name.'
  }

  const mobileDigits = normalizeMobile(values.mobile)
  if (!mobileDigits) {
    errors.mobile = 'Please enter your mobile number.'
  } else if (!mobilePattern.test(mobileDigits)) {
    errors.mobile = 'Please enter a valid 10-digit mobile number.'
  }

  if (values.email && !emailPattern.test(values.email)) {
    errors.email = 'Please enter a valid email address.'
  }

  return errors
}

function isValidDateParam(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value || '')
}

function StaySelectorSkeleton() {
  return (
    <div className="booking-stay-grid" aria-hidden="true">
      {Array.from({ length: 3 }, (_, index) => (
        <div className="booking-stay-option booking-stay-option--skeleton" key={index} />
      ))}
    </div>
  )
}

function BookingPage() {
  const { contactInfo } = useSiteContent()
  const [searchParams] = useSearchParams()

  const [stays, setStays] = useState([])
  const [isLoadingStays, setIsLoadingStays] = useState(true)
  const [staysError, setStaysError] = useState('')

  // ?checkIn=&checkOut= (e.g. arriving from the Stay Detail availability
  // widget) prefill the date fields — same "don't trust blindly" posture as
  // the ?stay= slug below: a malformed/stale value just fails validation
  // and/or the availability check, nothing more.
  const [formValues, setFormValues] = useState(() => {
    const checkInParam = searchParams.get('checkIn')
    const checkOutParam = searchParams.get('checkOut')
    return {
      ...initialFormState,
      checkIn: isValidDateParam(checkInParam) ? checkInParam : '',
      checkOut: isValidDateParam(checkOutParam) ? checkOutParam : '',
    }
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [successResult, setSuccessResult] = useState(null)

  // idle | checking | available | unavailable | contact | error
  const [availabilityStatus, setAvailabilityStatus] = useState('idle')
  const [availabilityMessage, setAvailabilityMessage] = useState('')
  const [priceEstimate, setPriceEstimate] = useState(null)

  const today = useMemo(() => getTodayIso(), [])

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoadingStays(true)
      setStaysError('')
      try {
        const data = await getStays()
        if (!cancelled) setStays(data)
      } catch (err) {
        if (!cancelled) setStaysError(err.message)
      } finally {
        if (!cancelled) setIsLoadingStays(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  // Preselect ?stay=<slug> only once it matches a real, active stay from the
  // API — an arbitrary/stale query string value is simply ignored.
  useEffect(() => {
    if (isLoadingStays || formValues.stayId) return
    const requestedSlug = searchParams.get('stay')
    if (!requestedSlug) return
    const matched = stays.find((stay) => stay.slug === requestedSlug)
    if (matched) {
      setFormValues((previous) => ({ ...previous, stayId: String(matched.id) }))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoadingStays, stays])

  // Availability is a live check, not a gate — the backend re-validates
  // authoritatively at submit time regardless of what this shows.
  useEffect(() => {
    const { stayId, checkIn, checkOut } = formValues
    if (!stayId || !checkIn || !checkOut || checkOut <= checkIn) {
      setAvailabilityStatus('idle')
      setPriceEstimate(null)
      return undefined
    }

    let cancelled = false
    setAvailabilityStatus('checking')
    setPriceEstimate(null)

    checkAvailability({ stayId: Number(stayId), checkIn, checkOut })
      .then((data) => {
        if (cancelled) return
        if (!data.inventoryManaged) {
          setAvailabilityStatus('contact')
          setAvailabilityMessage(data.message || 'Please contact Diamond Hill Resort to confirm availability.')
        } else {
          setAvailabilityStatus(data.available ? 'available' : 'unavailable')
        }
      })
      .catch(() => {
        if (!cancelled) setAvailabilityStatus('error')
      })

    getStayPrice({ stayId: Number(stayId), checkIn, checkOut })
      .then((data) => {
        if (!cancelled) setPriceEstimate(data)
      })
      .catch(() => {
        if (!cancelled) setPriceEstimate(null)
      })

    return () => {
      cancelled = true
    }
    // Deliberately narrow — only these three fields affect availability;
    // re-running on every formValues change (name, mobile, etc.) would
    // re-check on every keystroke for no reason.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formValues.stayId, formValues.checkIn, formValues.checkOut])

  const handleChange = (field, value) => {
    setFormValues((previous) => {
      const next = { ...previous, [field]: value }
      // Keep check-out valid whenever check-in changes to something that
      // would make the current check-out invalid — clear it rather than
      // silently submit a bad range.
      if (field === 'checkIn' && next.checkOut && next.checkOut <= value) {
        next.checkOut = ''
      }
      return next
    })
    setErrors((previous) => {
      if (!previous[field] && !previous.guests) return previous
      const next = { ...previous }
      delete next[field]
      delete next.guests
      return next
    })
    if (submitError) setSubmitError('')
  }

  const handleSelectStay = (stayId) => {
    handleChange('stayId', String(stayId))
  }

  const handleClearDates = () => {
    setFormValues((previous) => ({ ...previous, checkIn: '', checkOut: '' }))
  }

  const selectedStay = stays.find((stay) => String(stay.id) === String(formValues.stayId))
  const checkOutMin = formValues.checkIn ? addDaysIso(formValues.checkIn, 1) : today

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationErrors = validateForm(formValues, stays, today)
    setErrors(validationErrors)
    if (Object.keys(validationErrors).length > 0) return

    setIsSubmitting(true)
    setSubmitError('')
    try {
      const adults = Number(formValues.adults)
      const children = formValues.children === '' ? 0 : Number(formValues.children)
      const result = await createBooking({
        stayId: Number(formValues.stayId),
        guestName: formValues.guestName.trim(),
        mobile: formValues.mobile.trim(),
        email: formValues.email.trim(),
        checkIn: formValues.checkIn,
        checkOut: formValues.checkOut,
        adults,
        children,
        specialRequest: formValues.specialRequest.trim(),
      })
      setSuccessResult({
        ...result,
        stayName: selectedStay?.name || 'Selected stay',
        checkIn: formValues.checkIn,
        checkOut: formValues.checkOut,
        adults,
        children,
      })
    } catch (err) {
      setSubmitError(err.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  if (successResult) {
    const whatsappMessage = [
      'Hello Diamond Hill Resort,',
      'I submitted a booking request.',
      '',
      `Booking Reference: ${successResult.bookingReference}`,
      `Stay: ${successResult.stayName}`,
      `Check-in: ${formatDisplayDate(successResult.checkIn)}`,
      `Check-out: ${formatDisplayDate(successResult.checkOut)}`,
    ].join('\n')

    return (
      <section className="booking-page">
        <SEO title="Booking Request Received | Diamond Hill Resort Koyana" noindex path="/booking" />
        <div className="container booking-success">
          <CheckCircle2 size={40} strokeWidth={1.5} className="booking-success__icon" />
          <h1 className="booking-success__heading">Booking Request Received</h1>
          <p className="booking-success__message">
            Our team will contact you to confirm availability and final details.
          </p>

          <dl className="booking-success__details">
            <div>
              <dt>Booking Reference</dt>
              <dd>{successResult.bookingReference}</dd>
            </div>
            <div>
              <dt>Stay</dt>
              <dd>{successResult.stayName}</dd>
            </div>
            <div>
              <dt>Check-in</dt>
              <dd>{formatDisplayDate(successResult.checkIn)}</dd>
            </div>
            <div>
              <dt>Check-out</dt>
              <dd>{formatDisplayDate(successResult.checkOut)}</dd>
            </div>
            <div>
              <dt>Guests</dt>
              <dd>
                {successResult.adults} Adult{successResult.adults === 1 ? '' : 's'}
                {successResult.children > 0
                  ? `, ${successResult.children} Child${successResult.children === 1 ? '' : 'ren'}`
                  : ''}
              </dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd className="booking-success__status">Pending Confirmation</dd>
            </div>
            {successResult.estimatedTotal !== undefined && successResult.estimatedTotal !== null && (
              <div>
                <dt>Estimated Stay Total</dt>
                <dd>{formatCurrencyINR(successResult.estimatedTotal)}</dd>
              </div>
            )}
          </dl>

          {successResult.estimatedTotal !== undefined && successResult.estimatedTotal !== null && (
            <p className="booking-success__price-note">
              This is an estimated total based on current pricing. Final amount will be confirmed by
              Diamond Hill Resort.
            </p>
          )}

          <div className="booking-success__actions">
            <Link to="/" className="btn btn-outline">
              Back to Home
            </Link>
            <a
              href={buildWhatsappLink(contactInfo.whatsappNumber, whatsappMessage)}
              target="_blank"
              rel="noreferrer"
              className="btn btn-primary"
            >
              <MessageCircle size={16} strokeWidth={1.75} />
              WhatsApp Resort
            </a>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section className="booking-page">
      <SEO
        title="Request a Stay | Diamond Hill Resort Koyana"
        description="Request a stay at Diamond Hill Resort in Koyana, Maharashtra. Submit your dates and our team will confirm availability."
        path="/booking"
      />
      <PageHero
        eyebrow="Request a Stay"
        heading="Plan Your Stay"
        description="Choose your stay and preferred dates. Our team will contact you to confirm availability."
      />

      <div className="container booking-page__body">
        <form className="booking-form" onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label>Stay *</label>
            {isLoadingStays && <StaySelectorSkeleton />}

            {!isLoadingStays && staysError && (
              <div className="booking-stay-state">
                <p>Unable to load stays right now.</p>
                <Link to="/contact" className="btn btn-outline">
                  Contact Us
                </Link>
              </div>
            )}

            {!isLoadingStays && !staysError && stays.length === 0 && (
              <div className="booking-stay-state">
                <p>No stays are currently available for booking. Please contact us directly.</p>
                <Link to="/contact" className="btn btn-outline">
                  Contact Us
                </Link>
              </div>
            )}

            {!isLoadingStays && !staysError && stays.length > 0 && (
              <div className="booking-stay-grid" role="radiogroup" aria-label="Select a stay">
                {stays.map((stay) => (
                  <button
                    type="button"
                    key={stay.id}
                    className={`booking-stay-option ${
                      String(formValues.stayId) === String(stay.id) ? 'booking-stay-option--selected' : ''
                    }`}
                    role="radio"
                    aria-checked={String(formValues.stayId) === String(stay.id)}
                    onClick={() => handleSelectStay(stay.id)}
                  >
                    <div className="booking-stay-option__media">
                      {stay.featuredImage && (
                        <img src={stay.featuredImage} alt={stay.name} loading="lazy" />
                      )}
                    </div>
                    <div className="booking-stay-option__body">
                      <span className="booking-stay-option__name">{stay.name}</span>
                      {stay.guestCapacity && (
                        <span className="booking-stay-option__capacity">
                          <Users size={13} strokeWidth={1.5} />
                          Up to {stay.guestCapacity} guests
                        </span>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}
            {errors.stayId && <span className="form-field__error">{errors.stayId}</span>}
          </div>

          <div className="form-field-row">
            <div className="form-field">
              <label htmlFor="booking-check-in">Check-in *</label>
              <input
                type="date"
                id="booking-check-in"
                min={today}
                value={formValues.checkIn}
                onChange={(event) => handleChange('checkIn', event.target.value)}
                aria-invalid={Boolean(errors.checkIn)}
              />
              {errors.checkIn && <span className="form-field__error">{errors.checkIn}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="booking-check-out">Check-out *</label>
              <input
                type="date"
                id="booking-check-out"
                min={checkOutMin}
                value={formValues.checkOut}
                onChange={(event) => handleChange('checkOut', event.target.value)}
                aria-invalid={Boolean(errors.checkOut)}
              />
              {errors.checkOut && <span className="form-field__error">{errors.checkOut}</span>}
            </div>
          </div>

          {availabilityStatus === 'checking' && (
            <p className="booking-availability booking-availability--checking">
              <Loader2 size={15} strokeWidth={2} className="booking-availability__spin" />
              Checking availability...
            </p>
          )}

          {(availabilityStatus === 'available' || availabilityStatus === 'contact') && (
            <div
              className={`booking-availability ${
                availabilityStatus === 'available'
                  ? 'booking-availability--available'
                  : 'booking-availability--contact'
              }`}
            >
              {availabilityStatus === 'available' ? (
                <p>
                  <CheckCircle2 size={15} strokeWidth={1.75} />
                  Available for your selected dates. Availability shown is current and your request is
                  subject to final confirmation by Diamond Hill Resort.
                </p>
              ) : (
                <p>{availabilityMessage}</p>
              )}
              {priceEstimate?.pricingAvailable && (
                <div className="booking-price-summary">
                  <div className="booking-price-summary__row">
                    <span>{priceEstimate.nights} Night{priceEstimate.nights === 1 ? '' : 's'} Subtotal</span>
                    <span>{formatCurrencyINR(priceEstimate.subtotal)}</span>
                  </div>
                  {priceEstimate.taxPercentage !== null && priceEstimate.taxAmount > 0 && (
                    <div className="booking-price-summary__row">
                      <span>Tax ({priceEstimate.taxPercentage}%)</span>
                      <span>{formatCurrencyINR(priceEstimate.taxAmount)}</span>
                    </div>
                  )}
                  <div className="booking-price-summary__row booking-price-summary__row--total">
                    <span>Estimated Stay Total</span>
                    <span>{formatCurrencyINR(priceEstimate.estimatedTotal)}</span>
                  </div>
                  <p className="booking-price-summary__note">
                    Final amount will be confirmed by Diamond Hill Resort.
                  </p>
                </div>
              )}
            </div>
          )}

          {availabilityStatus === 'unavailable' && (
            <div className="booking-availability booking-availability--unavailable">
              <p>
                <TriangleAlert size={15} strokeWidth={1.75} />
                This stay is not available for all selected dates.
              </p>
              <div className="booking-availability__actions">
                <button type="button" className="booking-availability__action" onClick={handleClearDates}>
                  Change Dates
                </button>
                <Link to="/stay" className="booking-availability__action">
                  View Other Stays
                </Link>
                <a
                  href={buildWhatsappLink(
                    contactInfo.whatsappNumber,
                    'Hello Diamond Hill Resort, I would like to check availability for different dates.',
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="booking-availability__action"
                >
                  WhatsApp Resort
                </a>
              </div>
            </div>
          )}

          <div className="form-field-row">
            <div className="form-field">
              <label htmlFor="booking-adults">Adults *</label>
              <input
                type="number"
                id="booking-adults"
                min="1"
                value={formValues.adults}
                onChange={(event) => handleChange('adults', event.target.value)}
                aria-invalid={Boolean(errors.adults)}
              />
              {errors.adults && <span className="form-field__error">{errors.adults}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="booking-children">Children</label>
              <input
                type="number"
                id="booking-children"
                min="0"
                value={formValues.children}
                onChange={(event) => handleChange('children', event.target.value)}
                aria-invalid={Boolean(errors.children)}
              />
              {errors.children && <span className="form-field__error">{errors.children}</span>}
            </div>
          </div>
          {errors.guests && <span className="form-field__error">{errors.guests}</span>}

          <div className="form-field">
            <label htmlFor="booking-guest-name">Full Name *</label>
            <input
              type="text"
              id="booking-guest-name"
              autoComplete="name"
              value={formValues.guestName}
              onChange={(event) => handleChange('guestName', event.target.value)}
              aria-invalid={Boolean(errors.guestName)}
            />
            {errors.guestName && <span className="form-field__error">{errors.guestName}</span>}
          </div>

          <div className="form-field-row">
            <div className="form-field">
              <label htmlFor="booking-mobile">Mobile Number *</label>
              <input
                type="tel"
                id="booking-mobile"
                autoComplete="tel"
                inputMode="numeric"
                placeholder="10-digit mobile number"
                value={formValues.mobile}
                onChange={(event) => handleChange('mobile', event.target.value)}
                aria-invalid={Boolean(errors.mobile)}
              />
              {errors.mobile && <span className="form-field__error">{errors.mobile}</span>}
            </div>
            <div className="form-field">
              <label htmlFor="booking-email">Email</label>
              <input
                type="email"
                id="booking-email"
                autoComplete="email"
                value={formValues.email}
                onChange={(event) => handleChange('email', event.target.value)}
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && <span className="form-field__error">{errors.email}</span>}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="booking-special-request">Special Request</label>
            <textarea
              id="booking-special-request"
              rows={4}
              value={formValues.specialRequest}
              onChange={(event) => handleChange('specialRequest', event.target.value)}
            />
          </div>

          {submitError && (
            <p className="enquiry__form-error" role="alert">
              {submitError}
            </p>
          )}

          <p className="booking-form__notice">
            This is a booking request, not an instant confirmation. Availability and the final amount
            are confirmed by Diamond Hill Resort — no online payment is collected here.
          </p>

          <button type="submit" className="btn btn-primary booking-form__submit" disabled={isSubmitting}>
            {isSubmitting ? 'Requesting...' : 'Request Booking'}
          </button>
        </form>
      </div>
    </section>
  )
}

export default BookingPage
