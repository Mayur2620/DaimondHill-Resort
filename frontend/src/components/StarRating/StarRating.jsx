import { Star } from 'lucide-react'
import './StarRating.css'

function StarRating({ rating, size = 16, maxRating = 5 }) {
  const roundedRating = Math.round(rating)

  return (
    <div
      className="star-rating"
      role="img"
      aria-label={`Rated ${rating} out of ${maxRating} stars`}
    >
      {Array.from({ length: maxRating }, (_, index) => (
        <Star
          key={index}
          size={size}
          strokeWidth={1.5}
          className="star-rating__icon"
          fill={index < roundedRating ? 'currentColor' : 'none'}
          aria-hidden="true"
        />
      ))}
    </div>
  )
}

export default StarRating
