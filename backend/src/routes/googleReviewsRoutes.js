import { Router } from 'express'
import { getGoogleReviews } from '../controllers/googleReviewsController.js'
import { googleReviewsLimiter } from '../middleware/rateLimiters.js'

const router = Router()

router.get('/', googleReviewsLimiter, getGoogleReviews)

export default router
