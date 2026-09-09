import { Router } from 'express'
import { createBooking } from '../controllers/bookingController.js'
import { bookingLimiter } from '../middleware/rateLimiters.js'

const router = Router()

// Public — a guest submits a booking REQUEST. There is intentionally no
// public GET: booking records (guest contact info, admin notes) are private.
router.post('/', bookingLimiter, createBooking)

export default router
