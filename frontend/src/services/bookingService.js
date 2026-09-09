const API_URL = import.meta.env.VITE_API_URL

const GENERIC_ERROR_MESSAGE =
  'Unable to send your booking request right now. Please try again or contact us by phone/WhatsApp.'

/**
 * Submits a booking request to the backend. Resolves with the API's success
 * payload ({ bookingReference, status }), or throws an Error with a
 * customer-friendly message the caller can show directly in the UI.
 */
export async function createBooking(payload) {
  let response

  try {
    response = await fetch(`${API_URL}/bookings`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    throw new Error(GENERIC_ERROR_MESSAGE)
  }

  let result = null
  try {
    result = await response.json()
  } catch {
    // Non-JSON response body — fall through to the generic error below.
  }

  if (!response.ok || !result?.success) {
    throw new Error(result?.message || GENERIC_ERROR_MESSAGE)
  }

  return result.data
}
