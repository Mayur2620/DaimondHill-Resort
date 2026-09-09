import { useState } from 'react'
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react'
import { useSiteContent } from '../../context/useSiteContent'
import { submitEnquiry } from '../../services/enquiryService'
import './Enquiry.css'

const interestOptions = [
  'Stay',
  'Trekking',
  'Jungle Safari',
  'Camping',
  'Lunch / Dinner',
  'Family Trip',
  'Group Trip',
  'Other',
]

const initialFormState = {
  fullName: '',
  mobile: '',
  email: '',
  checkIn: '',
  checkOut: '',
  guests: '',
  interestedIn: '',
  message: '',
}

const mobilePattern = /^[6-9]\d{9}$/
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function getTodayIso() {
  const now = new Date()
  const offset = now.getTimezoneOffset()
  return new Date(now.getTime() - offset * 60000).toISOString().slice(0, 10)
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

function validateForm(values, today) {
  const errors = {}

  if (!values.fullName.trim()) {
    errors.fullName = 'Please enter your full name.'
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

  if (values.checkIn && values.checkIn < today) {
    errors.checkIn = 'Check-in date cannot be in the past.'
  }

  if (values.checkOut && values.checkOut < (values.checkIn || today)) {
    errors.checkOut = 'Check-out date cannot be before check-in date.'
  }

  return errors
}

// `asPageHeading` renders the section heading as an h1 for callers where
// this is the page's only heading (currently only /contact); the homepage
// usage leaves it as h2 since Hero already owns the h1 there.
function Enquiry({ asPageHeading = false }) {
  const { contactInfo, callLink, whatsappLink, emailLink, directionsLink } = useSiteContent()
  const [formValues, setFormValues] = useState(initialFormState)
  const [errors, setErrors] = useState({})
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const today = getTodayIso()

  const handleChange = (event) => {
    const { name, value } = event.target
    setFormValues((prev) => ({ ...prev, [name]: value }))

    // Clear an existing error the moment the user edits that field, rather than
    // leaving stale error text on screen until they submit again.
    setErrors((prev) => {
      if (!prev[name] && !(name === 'checkIn' && prev.checkOut)) return prev
      const next = { ...prev }
      delete next[name]
      if (name === 'checkIn') delete next.checkOut
      return next
    })
    if (submitError) setSubmitError('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const validationErrors = validateForm(formValues, today)
    setErrors(validationErrors)

    if (Object.keys(validationErrors).length > 0) return

    setIsSubmitting(true)
    setSubmitError('')
    try {
      await submitEnquiry({
        name: formValues.fullName.trim(),
        mobile: formValues.mobile.trim(),
        email: formValues.email.trim(),
        checkIn: formValues.checkIn,
        checkOut: formValues.checkOut,
        guests: formValues.guests,
        interestedIn: formValues.interestedIn,
        message: formValues.message.trim(),
      })
      setIsSubmitted(true)
    } catch (error) {
      setSubmitError(error.message)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSendAnother = () => {
    setFormValues(initialFormState)
    setErrors({})
    setSubmitError('')
    setIsSubmitted(false)
  }

  const HeadingTag = asPageHeading ? 'h1' : 'h2'

  return (
    <section className="enquiry" id="enquiry">
      <div className="container">
        <div className="enquiry__header">
          <span className="eyebrow">Plan Your Visit</span>
          <HeadingTag className="enquiry__heading">Plan Your Koyana Getaway</HeadingTag>
          <p className="enquiry__description">
            Planning a stay, family trip or adventure at Diamond Hill Resort? Send us your details
            and our team will help you plan your visit.
          </p>
        </div>

        <div className="enquiry__grid">
          <div className="enquiry__info">
            <h3 className="enquiry__info-title">{contactInfo.resortName}</h3>
            <p className="enquiry__info-location">{contactInfo.location}</p>
            <p className="enquiry__info-message">
              Have questions about stay, food, trekking, camping or group bookings? Contact us
              directly.
            </p>

            <ul className="enquiry__actions">
              <li>
                <a href={callLink} className="enquiry__action">
                  <Phone size={18} strokeWidth={1.5} className="enquiry__action-icon" />
                  <span>
                    <span className="enquiry__action-label">Call Us</span>
                    <span className="enquiry__action-value">{contactInfo.phoneDisplay}</span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={whatsappLink}
                  target="_blank"
                  rel="noreferrer"
                  className="enquiry__action"
                >
                  <MessageCircle size={18} strokeWidth={1.5} className="enquiry__action-icon" />
                  <span>
                    <span className="enquiry__action-label">WhatsApp Us</span>
                    <span className="enquiry__action-value">{contactInfo.phoneDisplay}</span>
                  </span>
                </a>
              </li>
              <li>
                <a href={emailLink} className="enquiry__action">
                  <Mail size={18} strokeWidth={1.5} className="enquiry__action-icon" />
                  <span>
                    <span className="enquiry__action-label">Email Us</span>
                    <span className="enquiry__action-value">{contactInfo.email}</span>
                  </span>
                </a>
              </li>
              <li>
                <a
                  href={directionsLink}
                  target="_blank"
                  rel="noreferrer"
                  className="enquiry__action"
                >
                  <MapPin size={18} strokeWidth={1.5} className="enquiry__action-icon" />
                  <span>
                    <span className="enquiry__action-label">Get Directions</span>
                    <span className="enquiry__action-value">{contactInfo.location}</span>
                  </span>
                </a>
              </li>
            </ul>
          </div>

          <div className="enquiry__form-card">
            {isSubmitted ? (
              <div className="enquiry__success" role="status">
                <h3 className="enquiry__success-title">Thank you!</h3>
                <p>Your enquiry has been received. Our team will contact you shortly.</p>
                <button type="button" className="btn btn-outline" onClick={handleSendAnother}>
                  Send Another Enquiry
                </button>
              </div>
            ) : (
              <form className="enquiry__form" onSubmit={handleSubmit} noValidate>
                <div className="form-field">
                  <label htmlFor="fullName">Full Name *</label>
                  <input
                    type="text"
                    id="fullName"
                    name="fullName"
                    autoComplete="name"
                    value={formValues.fullName}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.fullName)}
                    aria-describedby={errors.fullName ? 'fullName-error' : undefined}
                  />
                  {errors.fullName && (
                    <span className="form-field__error" id="fullName-error">
                      {errors.fullName}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="mobile">Mobile Number *</label>
                  <input
                    type="tel"
                    id="mobile"
                    name="mobile"
                    autoComplete="tel"
                    inputMode="numeric"
                    placeholder="10-digit mobile number"
                    value={formValues.mobile}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.mobile)}
                    aria-describedby={errors.mobile ? 'mobile-error' : undefined}
                  />
                  {errors.mobile && (
                    <span className="form-field__error" id="mobile-error">
                      {errors.mobile}
                    </span>
                  )}
                </div>

                <div className="form-field">
                  <label htmlFor="email">Email</label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    autoComplete="email"
                    value={formValues.email}
                    onChange={handleChange}
                    aria-invalid={Boolean(errors.email)}
                    aria-describedby={errors.email ? 'email-error' : undefined}
                  />
                  {errors.email && (
                    <span className="form-field__error" id="email-error">
                      {errors.email}
                    </span>
                  )}
                </div>

                <div className="form-field-row">
                  <div className="form-field">
                    <label htmlFor="checkIn">Check-in Date</label>
                    <input
                      type="date"
                      id="checkIn"
                      name="checkIn"
                      min={today}
                      value={formValues.checkIn}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.checkIn)}
                      aria-describedby={errors.checkIn ? 'checkIn-error' : undefined}
                    />
                    {errors.checkIn && (
                      <span className="form-field__error" id="checkIn-error">
                        {errors.checkIn}
                      </span>
                    )}
                  </div>

                  <div className="form-field">
                    <label htmlFor="checkOut">Check-out Date</label>
                    <input
                      type="date"
                      id="checkOut"
                      name="checkOut"
                      min={formValues.checkIn || today}
                      value={formValues.checkOut}
                      onChange={handleChange}
                      aria-invalid={Boolean(errors.checkOut)}
                      aria-describedby={errors.checkOut ? 'checkOut-error' : undefined}
                    />
                    {errors.checkOut && (
                      <span className="form-field__error" id="checkOut-error">
                        {errors.checkOut}
                      </span>
                    )}
                  </div>
                </div>

                <div className="form-field-row">
                  <div className="form-field">
                    <label htmlFor="guests">Number of Guests</label>
                    <input
                      type="number"
                      id="guests"
                      name="guests"
                      min="1"
                      value={formValues.guests}
                      onChange={handleChange}
                    />
                  </div>

                  <div className="form-field">
                    <label htmlFor="interestedIn">Interested In</label>
                    <select
                      id="interestedIn"
                      name="interestedIn"
                      value={formValues.interestedIn}
                      onChange={handleChange}
                    >
                      <option value="">Select an option</option>
                      {interestOptions.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="message">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    rows={4}
                    value={formValues.message}
                    onChange={handleChange}
                  />
                </div>

                {submitError && (
                  <p className="enquiry__form-error" role="alert">
                    {submitError}
                  </p>
                )}

                <button
                  type="submit"
                  className="btn btn-primary enquiry__submit"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Sending...' : 'Send Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

export default Enquiry
