export function isGooglePlacesConfigured() {
  return Boolean(process.env.GOOGLE_PLACES_API_KEY && process.env.GOOGLE_PLACE_ID)
}

export const googlePlaceId = process.env.GOOGLE_PLACE_ID || ''

// This public listing URL is not a Place ID and contains no credential. It
// keeps the supplied resort Maps destination available during API outages.
export const googleMapsFallbackUrl =
  process.env.GOOGLE_MAPS_FALLBACK_URL || 'https://share.google/NNDM1NhTmWIz7LKe9'
