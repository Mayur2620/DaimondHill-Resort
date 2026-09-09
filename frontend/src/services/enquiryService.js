const API_URL = import.meta.env.VITE_API_URL

const GENERIC_ERROR_MESSAGE =
  'Unable to send your enquiry right now. Please try again or contact us by phone/WhatsApp.'

/**
 * Submits an enquiry to the backend. Resolves with the API's success payload,
 * or throws an Error with a customer-friendly message (never a raw
 * network/server error) that the caller can show directly in the UI.
 */
export async function submitEnquiry(payload) {
  let response

  try {
    response = await fetch(`${API_URL}/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
  } catch {
    // Network failure — backend unreachable, no internet, CORS block, etc.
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

  return result
}
