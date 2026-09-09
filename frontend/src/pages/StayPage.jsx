import { useEffect, useState } from 'react'
import { Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import SEO from '../components/SEO/SEO'
import { stayContent } from '../data/stays'
import { getStays } from '../services/stayService'
import { optimizeCloudinaryUrl } from '../utils/cloudinaryImage'
import { formatCurrencyINR } from '../utils/formatCurrency'
import './StayPage.css'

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

function StayPage() {
  const [stays, setStays] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false

    async function load() {
      setIsLoading(true)
      setError('')
      try {
        const data = await getStays()
        if (!cancelled) setStays(data)
      } catch (err) {
        if (!cancelled) setError(err.message)
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <section className="stay-page">
      <SEO
        title="Stay at Diamond Hill Resort | Koyana"
        description="Explore comfortable stays at Diamond Hill Resort surrounded by the scenic beauty of Koyana, Maharashtra."
        path="/stay"
      />
      <div className="container">
        <div className="stay-page__header">
          <span className="eyebrow">{stayContent.eyebrow}</span>
          <h1 className="stay-page__heading">{stayContent.heading}</h1>
          <p className="stay-page__description">{stayContent.description}</p>
        </div>

        {isLoading && (
          <div className="stay-page__grid" aria-hidden="true">
            {Array.from({ length: 3 }, (_, index) => (
              <div className="stay-page-card stay-page-card--skeleton" key={index} />
            ))}
          </div>
        )}

        {!isLoading && error && (
          <div className="stay-page__state">
            <p>Unable to load stay information right now.</p>
            <Link to="/contact" className="btn btn-outline">
              Contact Us
            </Link>
          </div>
        )}

        {!isLoading && !error && stays.length === 0 && (
          <div className="stay-page__state">
            <p>
              No stays are available at the moment. Please contact Diamond Hill Resort for
              availability.
            </p>
            <Link to="/contact" className="btn btn-outline">
              Contact Us
            </Link>
          </div>
        )}

        {!isLoading && !error && stays.length > 0 && (
          <div className="stay-page__grid">
            {stays.map((stay) => (
              <article className="stay-page-card" key={stay.id}>
                <div className="stay-page-card__media">
                  {stay.featuredImage && (
                    <img
                      src={optimizeCloudinaryUrl(stay.featuredImage, { width: 640 })}
                      alt={`${stay.name} at Diamond Hill Resort`}
                      loading="lazy"
                    />
                  )}
                  {stay.isFeatured && <span className="stay-page-card__badge">Featured</span>}
                </div>
                <div className="stay-page-card__body">
                  {stay.stayType && <span className="stay-page-card__type">{stay.stayType}</span>}
                  <h2 className="stay-page-card__title">{stay.name}</h2>
                  {stay.shortDescription && (
                    <p className="stay-page-card__description">{stay.shortDescription}</p>
                  )}
                  {stay.guestCapacity && (
                    <span className="stay-page-card__guests">
                      <Users size={15} strokeWidth={1.5} />
                      {stay.guestCapacity} Guests
                    </span>
                  )}
                  <span
                    className={`stay-page-card__price ${
                      stay.pricingEnabled ? '' : 'stay-page-card__price--muted'
                    }`}
                  >
                    {getFromPriceLabel(stay)}
                  </span>
                  <div className="stay-page-card__actions">
                    <Link to={`/stay/${stay.slug}`} className="btn btn-outline stay-page-card__link">
                      View Details
                    </Link>
                    <Link to={`/booking?stay=${stay.slug}`} className="btn btn-primary stay-page-card__link">
                      Request Stay
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default StayPage
