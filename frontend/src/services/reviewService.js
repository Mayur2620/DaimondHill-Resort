const API_URL = import.meta.env.VITE_API_URL
const UNAVAILABLE_MESSAGE = 'Google reviews are temporarily unavailable.'

export async function getGoogleReviews() {
  let response
  try {
    response = await fetch(`${API_URL}/google-reviews`)
  } catch {
    throw new Error(UNAVAILABLE_MESSAGE)
  }

  let result = null
  try {
    result = await response.json()
  } catch {
    // A customer-safe fallback is used for non-JSON gateway or proxy errors.
  }

  if (!response.ok || !result?.success) {
    const error = new Error(result?.message || UNAVAILABLE_MESSAGE)
    error.status = response.status
    error.googleMapsUrl = result?.data?.googleMapsUrl || null
    throw error
  }

  return result.data
}
