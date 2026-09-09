import { Router } from 'express'
import {
  getAdminBooking,
  listAdminBookings,
  updateBookingNotes,
  updateBookingStatus,
} from '../controllers/bookingController.js'
import { requireAdminAuth } from '../middleware/adminAuth.js'

const router = Router()

// Every route below requires a valid admin session — booking records
// (guest contact info, admin notes) are private.
router.use(requireAdminAuth)

router.get('/', listAdminBookings)
router.get('/:id', getAdminBooking)
router.patch('/:id/status', updateBookingStatus)
router.patch('/:id/notes', updateBookingNotes)

export default router
