import { Router } from 'express'
import {
  getEnquiryById,
  listEnquiries,
  updateEnquiryStatus,
} from '../controllers/adminEnquiryController.js'
import { requireAdminAuth } from '../middleware/adminAuth.js'

const router = Router()

// Every route below requires a valid admin session — guest enquiry data is private.
router.use(requireAdminAuth)

router.get('/', listEnquiries)
router.get('/:id', getEnquiryById)
router.patch('/:id/status', updateEnquiryStatus)

export default router
