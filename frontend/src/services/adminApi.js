const API_URL = import.meta.env.VITE_API_URL
const TOKEN_KEY = 'diamondHillAdminToken'

const GENERIC_ERROR_MESSAGE = 'Something went wrong. Please try again.'
const NETWORK_ERROR_MESSAGE = 'Unable to connect to the admin server. Please try again.'

// ---------------------------------------------------------------------------
// Centralized token access — the only place that touches sessionStorage.
// ---------------------------------------------------------------------------

export function getAdminToken() {
  try {
    return sessionStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setAdminToken(token) {
  try {
    sessionStorage.setItem(TOKEN_KEY, token)
  } catch {
    // Storage unavailable (private browsing, etc.) — session just won't persist.
  }
}

export function clearAdminToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY)
  } catch {
    // ignore
  }
}

// ---------------------------------------------------------------------------
// Central 401 handling — AdminAuthProvider registers a handler so that any
// authenticated request, from anywhere, can clear the session on a 401
// without every page needing to import the auth context itself.
// ---------------------------------------------------------------------------

let unauthorizedHandler = null

export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler
}

// ---------------------------------------------------------------------------
// Fetch helper
// ---------------------------------------------------------------------------

async function adminFetch(path, { method = 'GET', body, auth = true } = {}) {
  const isFormData = body instanceof FormData
  const headers = isFormData ? {} : { 'Content-Type': 'application/json' }
  if (auth) {
    const token = getAdminToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      // Let the browser add the multipart boundary for FormData uploads.
      body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
    })
  } catch {
    throw new Error(NETWORK_ERROR_MESSAGE)
  }

  let result = null
  try {
    result = await response.json()
  } catch {
    // Non-JSON response body — fall through to the generic error below.
  }

  if (response.status === 401) {
    if (auth) unauthorizedHandler?.()
    const error = new Error(result?.message || 'Invalid email or password.')
    error.status = 401
    throw error
  }

  if (!response.ok || !result?.success) {
    const error = new Error(result?.message || GENERIC_ERROR_MESSAGE)
    error.status = response.status
    throw error
  }

  return result
}

// ---------------------------------------------------------------------------
// API functions
// ---------------------------------------------------------------------------

export async function adminLogin(email, password) {
  const result = await adminFetch('/admin/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false,
  })
  return result.data // { token, admin }
}

export async function getCurrentAdmin() {
  const result = await adminFetch('/admin/auth/me')
  return result.data
}

export async function getDashboardSummary() {
  const result = await adminFetch('/admin/dashboard/summary')
  return result.data
}

export async function getEnquiries({ page = 1, limit = 20, status = '', search = '' } = {}) {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('limit', String(limit))
  if (status) params.set('status', status)
  if (search) params.set('search', search)

  return adminFetch(`/admin/enquiries?${params.toString()}`)
}

export async function getEnquiryById(id) {
  const result = await adminFetch(`/admin/enquiries/${id}`)
  return result.data
}

export async function updateEnquiryStatus(id, status) {
  const result = await adminFetch(`/admin/enquiries/${id}/status`, {
    method: 'PATCH',
    body: { status },
  })
  return result.data
}

// ---------------------------------------------------------------------------
// Stay management
// ---------------------------------------------------------------------------

export async function getAdminStays() {
  const result = await adminFetch('/admin/stays')
  return result.data
}

export async function getAdminStay(id) {
  const result = await adminFetch(`/admin/stays/${id}`)
  return result.data
}

export async function createStay(data) {
  const result = await adminFetch('/admin/stays', { method: 'POST', body: data })
  return result.data
}

export async function updateStay(id, data) {
  const result = await adminFetch(`/admin/stays/${id}`, { method: 'PUT', body: data })
  return result.data
}

export async function updateStayStatus(id, isActive) {
  const result = await adminFetch(`/admin/stays/${id}/status`, {
    method: 'PATCH',
    body: { isActive },
  })
  return result.data
}

export async function deleteStay(id) {
  return adminFetch(`/admin/stays/${id}`, { method: 'DELETE' })
}

export async function uploadStayImage(file) {
  const body = new FormData()
  body.append('image', file)
  const result = await adminFetch('/admin/uploads/stay', { method: 'POST', body })
  return result.data
}

// ---------------------------------------------------------------------------
// Gallery management
// ---------------------------------------------------------------------------

export async function getAdminGallery() {
  const result = await adminFetch('/admin/gallery')
  return result.data
}

export async function getAdminGalleryItem(id) {
  const result = await adminFetch(`/admin/gallery/${id}`)
  return result.data
}

export async function createGalleryItem(data) {
  const result = await adminFetch('/admin/gallery', { method: 'POST', body: data })
  return result.data
}

export async function updateGalleryItem(id, data) {
  const result = await adminFetch(`/admin/gallery/${id}`, { method: 'PUT', body: data })
  return result.data
}

export async function updateGalleryItemStatus(id, isActive) {
  const result = await adminFetch(`/admin/gallery/${id}/status`, {
    method: 'PATCH',
    body: { isActive },
  })
  return result.data
}

export async function deleteGalleryItem(id) {
  return adminFetch(`/admin/gallery/${id}`, { method: 'DELETE' })
}

export async function uploadGalleryImage(file) {
  const body = new FormData()
  body.append('image', file)
  const result = await adminFetch('/admin/uploads/gallery', { method: 'POST', body })
  return result.data
}

// ---------------------------------------------------------------------------
// Experiences management
// ---------------------------------------------------------------------------

export async function getAdminExperiences() {
  const result = await adminFetch('/admin/experiences')
  return result.data
}

export async function getAdminExperience(id) {
  const result = await adminFetch(`/admin/experiences/${id}`)
  return result.data
}

export async function createExperience(data) {
  const result = await adminFetch('/admin/experiences', { method: 'POST', body: data })
  return result.data
}

export async function updateExperience(id, data) {
  const result = await adminFetch(`/admin/experiences/${id}`, { method: 'PUT', body: data })
  return result.data
}

export async function updateExperienceStatus(id, isActive) {
  const result = await adminFetch(`/admin/experiences/${id}/status`, {
    method: 'PATCH',
    body: { isActive },
  })
  return result.data
}

export async function deleteExperience(id) {
  return adminFetch(`/admin/experiences/${id}`, { method: 'DELETE' })
}

export async function uploadExperienceImage(file) {
  const body = new FormData()
  body.append('image', file)
  const result = await adminFetch('/admin/uploads/experience', { method: 'POST', body })
  return result.data
}

// ---------------------------------------------------------------------------
// Dining management
// ---------------------------------------------------------------------------

export async function getAdminDining() {
  const result = await adminFetch('/admin/dining')
  return result.data
}

export async function getAdminDiningItem(id) {
  const result = await adminFetch(`/admin/dining/${id}`)
  return result.data
}

export async function createDiningItem(data) {
  const result = await adminFetch('/admin/dining', { method: 'POST', body: data })
  return result.data
}

export async function updateDiningItem(id, data) {
  const result = await adminFetch(`/admin/dining/${id}`, { method: 'PUT', body: data })
  return result.data
}

export async function updateDiningStatus(id, isActive) {
  const result = await adminFetch(`/admin/dining/${id}/status`, {
    method: 'PATCH',
    body: { isActive },
  })
  return result.data
}

export async function deleteDiningItem(id) {
  return adminFetch(`/admin/dining/${id}`, { method: 'DELETE' })
}

export async function uploadDiningImage(file) {
  const body = new FormData()
  body.append('image', file)
  const result = await adminFetch('/admin/uploads/dining', { method: 'POST', body })
  return result.data
}

// ---------------------------------------------------------------------------
// Website content management
// ---------------------------------------------------------------------------

export async function getAdminSiteContent() {
  const result = await adminFetch('/admin/site-content')
  return result.data
}

export async function updateAdminSiteContent(data) {
  const result = await adminFetch('/admin/site-content', { method: 'PUT', body: data })
  return result.data
}

export async function uploadSiteImage(file) {
  const body = new FormData()
  body.append('image', file)
  const result = await adminFetch('/admin/uploads/site', { method: 'POST', body })
  return result.data
}

// ---------------------------------------------------------------------------
// Booking management
// ---------------------------------------------------------------------------

export async function getBookings({
  page = 1,
  limit = 20,
  status = '',
  search = '',
  fromDate = '',
  toDate = '',
} = {}) {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('limit', String(limit))
  if (status) params.set('status', status)
  if (search) params.set('search', search)
  if (fromDate) params.set('fromDate', fromDate)
  if (toDate) params.set('toDate', toDate)

  return adminFetch(`/admin/bookings?${params.toString()}`)
}

export async function getBooking(id) {
  const result = await adminFetch(`/admin/bookings/${id}`)
  return result.data
}

export async function updateBookingStatus(id, status) {
  const result = await adminFetch(`/admin/bookings/${id}/status`, {
    method: 'PATCH',
    body: { status },
  })
  return result.data
}

export async function updateBookingNotes(id, adminNotes) {
  const result = await adminFetch(`/admin/bookings/${id}/notes`, {
    method: 'PATCH',
    body: { adminNotes },
  })
  return result.data
}

// ---------------------------------------------------------------------------
// Stay availability / inventory management
// ---------------------------------------------------------------------------

export async function getAdminStayAvailability(stayId, from, to) {
  const params = new URLSearchParams({ from, to })
  const result = await adminFetch(`/admin/stays/${stayId}/availability?${params.toString()}`)
  return result.data
}

export async function updateStayAvailabilityOverride(stayId, date, data) {
  const result = await adminFetch(`/admin/stays/${stayId}/availability/${date}`, {
    method: 'PUT',
    body: data,
  })
  return result.data
}

export async function deleteStayAvailabilityOverride(stayId, date) {
  return adminFetch(`/admin/stays/${stayId}/availability/${date}`, { method: 'DELETE' })
}

// ---------------------------------------------------------------------------
// Stay seasonal rate management
// ---------------------------------------------------------------------------

export async function getStayRates(stayId) {
  const result = await adminFetch(`/admin/stays/${stayId}/rates`)
  return result.data
}

export async function createStayRate(stayId, data) {
  const result = await adminFetch(`/admin/stays/${stayId}/rates`, { method: 'POST', body: data })
  return result.data
}

export async function updateStayRate(stayId, rateId, data) {
  const result = await adminFetch(`/admin/stays/${stayId}/rates/${rateId}`, { method: 'PUT', body: data })
  return result.data
}

export async function updateStayRateStatus(stayId, rateId, isActive) {
  const result = await adminFetch(`/admin/stays/${stayId}/rates/${rateId}/status`, {
    method: 'PATCH',
    body: { isActive },
  })
  return result.data
}

export async function deleteStayRate(stayId, rateId) {
  return adminFetch(`/admin/stays/${stayId}/rates/${rateId}`, { method: 'DELETE' })
}

export async function previewStayPrice(stayId, checkIn, checkOut) {
  const params = new URLSearchParams({ checkIn, checkOut })
  const result = await adminFetch(`/admin/stays/${stayId}/rates/preview?${params.toString()}`)
  return result.data
}

// ---------------------------------------------------------------------------
// Package management
// ---------------------------------------------------------------------------

export async function getAdminPackages() {
  const result = await adminFetch('/admin/packages')
  return result.data
}

export async function getAdminPackage(id) {
  const result = await adminFetch(`/admin/packages/${id}`)
  return result.data
}

export async function createPackage(data) {
  const result = await adminFetch('/admin/packages', { method: 'POST', body: data })
  return result.data
}

export async function updatePackage(id, data) {
  const result = await adminFetch(`/admin/packages/${id}`, { method: 'PUT', body: data })
  return result.data
}

export async function updatePackageStatus(id, isActive) {
  const result = await adminFetch(`/admin/packages/${id}/status`, {
    method: 'PATCH',
    body: { isActive },
  })
  return result.data
}

export async function deletePackage(id) {
  return adminFetch(`/admin/packages/${id}`, { method: 'DELETE' })
}

export async function uploadPackageImage(file) {
  const body = new FormData()
  body.append('image', file)
  const result = await adminFetch('/admin/uploads/package', { method: 'POST', body })
  return result.data
}
