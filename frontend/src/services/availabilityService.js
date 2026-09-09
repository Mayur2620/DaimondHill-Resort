const API_URL = import.meta.env.VITE_API_URL

const GENERIC_ERROR_MESSAGE = 'Unable to check availability right now.'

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

// Point check for one stay + date range. Resolves to one of:
//   { inventoryManaged: false, available: null, message }
//   { inventoryManaged: true, available: true|false, minimumAvailableUnits, nights, dates }
export async function checkAvailability({ stayId, checkIn, checkOut }) {
  const params = new URLSearchParams({ stayId: String(stayId), checkIn, checkOut })
  return publicFetch(`/availability?${params.toString()}`)
}

// Calendar of { date, availableUnits } for a stay across [from, to] (inclusive).
export async function getStayAvailabilityCalendar(stayId, from, to) {
  const params = new URLSearchParams({ from, to })
  return publicFetch(`/stays/${stayId}/availability?${params.toString()}`)
}
