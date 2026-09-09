const API_URL = import.meta.env.VITE_API_URL

const GENERIC_ERROR_MESSAGE = 'Unable to calculate pricing right now.'

async function publicFetch(path) {
  let response
  try {
    response = await fetch(`${API_URL}${path}`)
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
    const error = new Error(result?.message || GENERIC_ERROR_MESSAGE)
    error.status = response.status
    throw error
  }

  return result.data
}

// Resolves to one of:
//   { pricingAvailable: false, message }
//   { pricingAvailable: true, nights, subtotal, taxAmount, taxPercentage, estimatedTotal, currency, nightlyBreakdown }
export async function getStayPrice({ stayId, checkIn, checkOut, adults, children }) {
  const params = new URLSearchParams({ stayId: String(stayId), checkIn, checkOut })
  if (adults !== undefined && adults !== null) params.set('adults', String(adults))
  if (children !== undefined && children !== null) params.set('children', String(children))
  return publicFetch(`/pricing/stay?${params.toString()}`)
}
