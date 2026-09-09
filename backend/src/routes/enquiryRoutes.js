import { Router } from 'express'
import { createEnquiry } from '../controllers/enquiryController.js'
import { enquiryLimiter } from '../middleware/rateLimiters.js'

const router = Router()

// Listing/managing enquiries will live behind admin authentication in a later phase.
router.post('/', enquiryLimiter, createEnquiry)

export default router
