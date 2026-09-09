import { googlePlaceId, isGooglePlacesConfigured } from '../config/googlePlaces.js'

const PLACE_DETAILS_URL = 'https://places.googleapis.com/v1/places'
const FIELD_MASK = 'displayName,rating,userRatingCount,googleMapsUri,reviews'

export class GooglePlacesConfigurationError extends Error {}

export class GooglePlacesRequestError extends Error {
  constructor(status) {
    super('Google Places request failed.')
    this.status = status
  }
}

function mapText(text) {
  return typeof text?.text === 'string' ? text.text : ''
}

function mapReview(review, index) {
  const author = review.authorAttribution || {}
  return {
    // `name` is Google's stable review resource name when supplied. The
    // fallback avoids creating a client-only database identity.
    id: review.name || `google-review-${index}`,
    author: {
      name: author.displayName || 'Google Maps user',
      profileUrl: author.uri || null,
      photoUrl: author.photoUri || null,
    },
    rating: typeof review.rating === 'number' ? review.rating : null,
    // Prefer Google's localized text. originalText is only a fallback when
    // localized text is absent; no content is translated or rewritten here.
    text: mapText(review.text) || mapText(review.originalText),
    relativeTime: review.relativePublishTimeDescription || '',
    publishTime: review.publishTime || null,
    googleMapsUrl: review.googleMapsUri || null,
  }
}

function transformPlace(place) {
  return {
    placeName: place.displayName?.text || '',
    rating: typeof place.rating === 'number' ? place.rating : null,
    reviewCount: typeof place.userRatingCount === 'number' ? place.userRatingCount : 0,
    googleMapsUrl: place.googleMapsUri || null,
    reviews: Array.isArray(place.reviews) ? place.reviews.map(mapReview) : [],
  }
}

export async function getGooglePlaceReviews() {
  if (!isGooglePlacesConfigured()) {
    throw new GooglePlacesConfigurationError('Google Places is not configured.')
  }

  let response
  try {
    response = await fetch(`${PLACE_DETAILS_URL}/${encodeURIComponent(googlePlaceId)}`, {
      headers: {
        'X-Goog-Api-Key': process.env.GOOGLE_PLACES_API_KEY,
        'X-Goog-FieldMask': FIELD_MASK,
      },
    })
  } catch {
    throw new GooglePlacesRequestError(null)
  }

  if (!response.ok) {
    throw new GooglePlacesRequestError(response.status)
  }

  let place
  try {
    place = await response.json()
  } catch {
    throw new GooglePlacesRequestError(response.status)
  }

  if (!place || typeof place !== 'object') {
    throw new GooglePlacesRequestError(response.status)
  }

  return transformPlace(place)
}

export { FIELD_MASK }
