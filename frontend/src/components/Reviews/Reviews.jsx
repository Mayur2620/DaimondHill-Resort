import { ExternalLink, MapPinned, User } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import StarRating from '../StarRating/StarRating'
import { getGoogleReviews } from '../../services/reviewService'
import './Reviews.css'

const PREVIEW_REVIEW_LIMIT = 3

function ReviewAvatar({ author }) {
  if (author.photoUrl) return <img className="review-card__avatar-image" src={author.photoUrl} alt="" />
  return <span className="review-card__avatar" aria-hidden="true"><User size={18} strokeWidth={1.5} /></span>
}

function ReviewCard({ review }) {
  const authorName = review.author.name || 'Google Maps user'
  const author = review.author.profileUrl ? (
    <a href={review.author.profileUrl} target="_blank" rel="noopener noreferrer" className="review-card__name">{authorName}</a>
  ) : <span className="review-card__name">{authorName}</span>

  return (
    <li className="review-card">
      <div className="review-card__header">
        <ReviewAvatar author={review.author} />
        <div className="review-card__meta">{author}{review.relativeTime && <span className="review-card__date">{review.relativeTime}</span>}</div>
        <span className="review-card__source">Google Maps</span>
      </div>
      {typeof review.rating === 'number' && <StarRating rating={review.rating} size={15} />}
      {review.text && <p className="review-card__text">{review.text}</p>}
      {review.googleMapsUrl && <a className="review-card__link" href={review.googleMapsUrl} target="_blank" rel="noopener noreferrer">View on Google Maps <ExternalLink size={13} strokeWidth={1.75} /></a>}
    </li>
  )
}

function ReviewsSkeleton({ preview }) {
  const count = preview ? 2 : 4
  return (
    <div className="reviews__grid" aria-hidden="true">
      <div className="reviews__summary reviews__summary--skeleton"><span /><span /><span /></div>
      <ul className="reviews__list">{Array.from({ length: count }, (_, index) => <li className="review-card review-card--skeleton" key={index} />)}</ul>
    </div>
  )
}

function Reviews({ preview = false }) {
  const [reviewData, setReviewData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [fallbackMapsUrl, setFallbackMapsUrl] = useState(null)

  useEffect(() => {
    let cancelled = false
    async function loadReviews() {
      setIsLoading(true)
      setError('')
      setFallbackMapsUrl(null)
      try {
        const data = await getGoogleReviews()
        if (!cancelled) setReviewData(data)
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Google reviews are temporarily unavailable.')
          setFallbackMapsUrl(err.googleMapsUrl || null)
        }
      } finally {
        if (!cancelled) setIsLoading(false)
      }
    }
    loadReviews()
    return () => { cancelled = true }
  }, [])

  // The homepage stays compact when the external service is unavailable; the
  // dedicated page gives visitors the full customer-safe error state.
  if (preview && !isLoading && error) return null

  const displayedReviews = preview ? (reviewData?.reviews || []).slice(0, PREVIEW_REVIEW_LIMIT) : reviewData?.reviews || []
  // Embedded on the homepage, Hero already owns the h1; on the standalone
  // /reviews page this is the page's only heading.
  const HeadingTag = preview ? 'h2' : 'h1'

  return (
    <section className={`reviews ${preview ? 'reviews--preview' : ''}`} id="reviews">
      <div className="container">
        <div className="reviews__header">
          <span className="eyebrow">Google Maps / Guest Reviews</span>
          <HeadingTag className="reviews__heading">Loved by Our Guests</HeadingTag>
          <p className="reviews__description">Recent public guest feedback for Diamond Hill Resort, provided by Google Maps.</p>
        </div>
        {isLoading && <ReviewsSkeleton preview={preview} />}
        {!isLoading && error && <div className="reviews__unavailable" role="status"><MapPinned size={22} strokeWidth={1.5} aria-hidden="true" /><div><p>Google reviews are temporarily unavailable.</p>{fallbackMapsUrl && <a href={fallbackMapsUrl} target="_blank" rel="noopener noreferrer">View on Google Maps <ExternalLink size={13} strokeWidth={1.75} /></a>}</div></div>}
        {!isLoading && !error && reviewData && (
          <div className="reviews__grid">
            <div className="reviews__summary">
              <MapPinned className="reviews__summary-icon" size={20} strokeWidth={1.5} aria-hidden="true" />
              <span className="reviews__summary-label">Google Maps</span>
              {typeof reviewData.rating === 'number' && <><span className="reviews__summary-rating">{reviewData.rating.toFixed(1)} <small>/ 5</small></span><StarRating rating={reviewData.rating} size={20} /></>}
              <span className="reviews__summary-count">{reviewData.reviewCount} Google ratings</span>
              {reviewData.googleMapsUrl && <a href={reviewData.googleMapsUrl} className="btn btn-outline reviews__summary-cta" target="_blank" rel="noopener noreferrer">View All Reviews on Google Maps <ExternalLink size={15} strokeWidth={1.75} /></a>}
              {preview && <Link to="/reviews" className="btn btn-primary reviews__all-link">Read All Reviews</Link>}
            </div>
            <div>
              {displayedReviews.length > 0 ? <ul className="reviews__list">{displayedReviews.map((review) => <ReviewCard review={review} key={review.id} />)}</ul> : <p className="reviews__empty">No written Google reviews are available to display right now.</p>}
              <p className="reviews__notice">Reviews are provided by Google Maps and may be ordered by relevance.</p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default Reviews
