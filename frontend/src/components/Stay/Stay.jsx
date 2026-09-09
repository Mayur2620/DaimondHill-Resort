import { ArrowRight, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { stayContent } from '../../data/stays'
import { optimizeCloudinaryUrl } from '../../utils/cloudinaryImage'
import './Stay.css'

function StayMeta({ stay }) {
  return (
    <ul className="stay-card__meta">
      {stay.guestCapacity && (
        <li>
          <Users size={16} strokeWidth={1.5} />
          <span>{stay.guestCapacity} Guests</span>
        </li>
      )}
      {stay.stayType && <li>{stay.stayType}</li>}
    </ul>
  )
}

// Renders a short preview (a featured stay + up to two others). `stays` is
// expected to already be featured-first sorted and limited by the caller.
function Stay({ stays }) {
  const [featuredStay, ...otherStays] = stays

  return (
    <section className="stay" id="stay">
      <div className="container">
        <div className="stay__header">
          <span className="eyebrow">{stayContent.eyebrow}</span>
          <h2 className="stay__heading">{stayContent.heading}</h2>
          <p className="stay__description">{stayContent.description}</p>
        </div>

        {featuredStay && (
          <article className="stay-card stay-card--featured">
            <div className="stay-card__media">
              <img
                src={optimizeCloudinaryUrl(featuredStay.featuredImage, { width: 900 })}
                alt={`${featuredStay.name} at Diamond Hill Resort`}
                loading="lazy"
              />
            </div>
            <div className="stay-card__body">
              {featuredStay.stayType && (
                <span className="stay-card__type">{featuredStay.stayType}</span>
              )}
              <h3 className="stay-card__title">{featuredStay.name}</h3>
              <p className="stay-card__description">{featuredStay.shortDescription}</p>
              <StayMeta stay={featuredStay} />
              <span className="stay-card__price">Contact for Price</span>
              <div className="stay-card__actions">
                <Link to={`/booking?stay=${featuredStay.slug}`} className="btn btn-primary">
                  Request Stay
                </Link>
                <Link to={`/stay/${featuredStay.slug}`} className="btn btn-outline">
                  View Stay
                </Link>
              </div>
            </div>
          </article>
        )}

        <div className="stay__grid">
          {otherStays.map((stay) => (
            <article className="stay-card" key={stay.id}>
              <div className="stay-card__media">
                <img
                  src={optimizeCloudinaryUrl(stay.featuredImage, { width: 480 })}
                  alt={`${stay.name} at Diamond Hill Resort`}
                  loading="lazy"
                />
              </div>
              <div className="stay-card__body">
                {stay.stayType && <span className="stay-card__type">{stay.stayType}</span>}
                <h3 className="stay-card__title">{stay.name}</h3>
                <p className="stay-card__description">{stay.shortDescription}</p>
                <StayMeta stay={stay} />
                <span className="stay-card__price">Contact for Price</span>
                <div className="stay-card__actions">
                  <Link to={`/stay/${stay.slug}`} className="stay-card__link">
                    View Stay
                    <ArrowRight size={15} strokeWidth={1.75} />
                  </Link>
                  <Link to={`/booking?stay=${stay.slug}`} className="btn btn-outline stay-card__enquire">
                    Request Stay
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Stay
