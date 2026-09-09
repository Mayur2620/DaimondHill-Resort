const API_URL = import.meta.env.VITE_API_URL

const GENERIC_ERROR_MESSAGE = 'Unable to load the gallery right now.'

export async function getGalleryImages({ category = '' } = {}) {
  const params = new URLSearchParams()
  if (category && category !== 'all') params.set('category', category)
  const query = params.toString()

  let response
  try {
    response = await fetch(`${API_URL}/gallery${query ? `?${query}` : ''}`)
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
