const API_URL = import.meta.env.VITE_API_URL

const GENERIC_ERROR_MESSAGE = 'Unable to load experience information right now.'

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

  return result
}

export async function getExperiences() {
  const result = await publicFetch('/experiences')
  return result.data
}

export async function getExperienceBySlug(slug) {
  const result = await publicFetch(`/experiences/${encodeURIComponent(slug)}`)
  return result.data
}
