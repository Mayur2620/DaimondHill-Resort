import { Router } from 'express'
import { getPublicStayCalendar } from '../controllers/availabilityController.js'
import { getPublicStayBySlug, listPublicStays } from '../controllers/stayController.js'

const router = Router()

router.get('/', listPublicStays)
// Two path segments (":id/availability"), so this never collides with the
// single-segment ":slug" route below regardless of declaration order.
router.get('/:id/availability', getPublicStayCalendar)
router.get('/:slug', getPublicStayBySlug)

export default router
