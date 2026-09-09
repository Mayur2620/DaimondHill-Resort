import cors from 'cors'
import express from 'express'
import helmet from 'helmet'
import adminAuthRoutes from './routes/adminAuthRoutes.js'
import adminBookingRoutes from './routes/adminBookingRoutes.js'
import adminDashboardRoutes from './routes/adminDashboardRoutes.js'
import adminDiningRoutes from './routes/adminDiningRoutes.js'
import adminEnquiryRoutes from './routes/adminEnquiryRoutes.js'
import adminExperienceRoutes from './routes/adminExperienceRoutes.js'
import adminGalleryRoutes from './routes/adminGalleryRoutes.js'
import adminPackageRoutes from './routes/adminPackageRoutes.js'
import adminSiteContentRoutes from './routes/adminSiteContentRoutes.js'
import adminStayRoutes from './routes/adminStayRoutes.js'
import adminUploadRoutes from './routes/adminUploadRoutes.js'
import availabilityRoutes from './routes/availabilityRoutes.js'
import bookingRoutes from './routes/bookingRoutes.js'
import diningRoutes from './routes/diningRoutes.js'
import enquiryRoutes from './routes/enquiryRoutes.js'
import experienceRoutes from './routes/experienceRoutes.js'
import galleryRoutes from './routes/galleryRoutes.js'
import googleReviewsRoutes from './routes/googleReviewsRoutes.js'
import packageRoutes from './routes/packageRoutes.js'
import pricingRoutes from './routes/pricingRoutes.js'
import siteContentRoutes from './routes/siteContentRoutes.js'
import stayRoutes from './routes/stayRoutes.js'
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js'
import { generalApiLimiter } from './middleware/rateLimiters.js'

const app = express()

// Only relevant when deployed behind a reverse proxy that sits exactly one
// hop in front of this server (Render, Railway, Netlify's own edge, etc.) —
// it makes req.ip resolve to the real client IP (from X-Forwarded-For)
// instead of the proxy's, which express-rate-limit depends on to key limits
// per visitor rather than per proxy. Trusting only 1 hop (not `true`, which
// would trust the whole chain) avoids a client being able to spoof its own
// IP via a forged X-Forwarded-For header. Opt-in via env — never assumed.
if (process.env.TRUST_PROXY === '1' || process.env.TRUST_PROXY === 'true') {
  app.set('trust proxy', 1)
}

// This API only ever returns JSON — it never renders an HTML document, so a
// Content-Security-Policy header is a no-op here (CSP only governs pages a
// browser renders). crossOriginResourcePolicy is relaxed because this API
// is deliberately called cross-origin by a separate frontend domain.
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }))

const configuredOrigins = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

function isAllowedOrigin(origin) {
  if (!origin) return true // Non-browser requests such as local health checks.
  if (configuredOrigins.includes(origin)) return true

  // Vite automatically moves to the next available localhost port in
  // development. Allow those local origins without loosening production CORS.
  return process.env.NODE_ENV !== 'production' && /^https?:\/\/localhost(?::\d+)?$/.test(origin)
}

app.use(
  cors({
    origin(origin, callback) {
      if (isAllowedOrigin(origin)) return callback(null, true)
      return callback(new Error('Origin is not allowed by CORS.'))
    },
  }),
)
// Generous JSON/urlencoded body limits — every current form (enquiry,
// booking, admin content edits) is small text; this only exists to reject
// abusive oversized payloads outright. Image uploads go through multer's
// own separate memoryStorage limit (see middleware/upload.js), not this.
app.use(express.json({ limit: '200kb' }))
app.use(express.urlencoded({ extended: true, limit: '200kb' }))

app.use('/api', generalApiLimiter)

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Diamond Hill Resort API is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
  })
})

app.use('/api/enquiries', enquiryRoutes)
app.use('/api/stays', stayRoutes)
app.use('/api/gallery', galleryRoutes)
app.use('/api/google-reviews', googleReviewsRoutes)
app.use('/api/experiences', experienceRoutes)
app.use('/api/dining', diningRoutes)
app.use('/api/site-content', siteContentRoutes)
app.use('/api/bookings', bookingRoutes)
app.use('/api/availability', availabilityRoutes)
app.use('/api/pricing', pricingRoutes)
app.use('/api/packages', packageRoutes)

// Admin-only routes — each is protected by requireAdminAuth (login itself is public).
app.use('/api/admin/auth', adminAuthRoutes)
app.use('/api/admin/enquiries', adminEnquiryRoutes)
app.use('/api/admin/dashboard', adminDashboardRoutes)
app.use('/api/admin/stays', adminStayRoutes)
app.use('/api/admin/gallery', adminGalleryRoutes)
app.use('/api/admin/uploads', adminUploadRoutes)
app.use('/api/admin/experiences', adminExperienceRoutes)
app.use('/api/admin/dining', adminDiningRoutes)
app.use('/api/admin/site-content', adminSiteContentRoutes)
app.use('/api/admin/bookings', adminBookingRoutes)
app.use('/api/admin/packages', adminPackageRoutes)

app.use(notFoundHandler)
app.use(errorHandler)

export default app
