import rateLimit from 'express-rate-limit'

// Every limiter returns a clean, generic JSON message — never counts,
// reset times, or anything else that helps an attacker calibrate retries.
function limiterMessage(message) {
  return { success: false, message }
}

// Baseline for the whole /api surface. Generous enough that no real guest or
// admin browsing the site normally will ever notice it; it exists to blunt
// broad scripted abuse (scraping, credential stuffing bursts, etc.).
export const generalApiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 600,
  standardHeaders: true,
  legacyHeaders: false,
  message: limiterMessage('Too many requests. Please try again later.'),
})

// Admin login is the highest-value target on this API — strict, but the
// window is short enough that a genuine admin who mistypes a password a few
// times is never meaningfully inconvenienced. Never locks the account itself
// (that stays entirely in admin_users.is_active, set by another admin).
export const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: limiterMessage('Too many login attempts. Please try again later.'),
})

// Public enquiry/booking submissions — moderate. High enough for a genuine
// family submitting one enquiry and one booking request in the same visit,
// low enough to blunt a scripted spam burst.
export const enquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: limiterMessage('Too many requests submitted. Please try again later.'),
})

export const bookingLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 12,
  standardHeaders: true,
  legacyHeaders: false,
  message: limiterMessage('Too many booking requests submitted. Please try again later.'),
})

// The Google Reviews endpoint proxies a metered, billed Google Places API
// call — this protects that quota/cost from being hammered, not guest UX.
export const googleReviewsLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 120,
  standardHeaders: true,
  legacyHeaders: false,
  message: limiterMessage('Too many requests. Please try again later.'),
})
