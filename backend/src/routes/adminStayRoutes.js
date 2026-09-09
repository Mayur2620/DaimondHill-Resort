import { Router } from 'express'
import {
  deleteAdminStayAvailabilityOverride,
  getAdminStayCalendar,
  putAdminStayAvailabilityOverride,
} from '../controllers/availabilityController.js'
import {
  createStay,
  deleteStay,
  getAdminStay,
  listAdminStays,
  updateStay,
  updateStayStatus,
} from '../controllers/stayController.js'
import {
  createStayRate,
  deleteStayRate,
  listStayRates,
  previewStayPrice,
  updateStayRate,
  updateStayRateStatus,
} from '../controllers/stayRateController.js'
import { requireAdminAuth } from '../middleware/adminAuth.js'

const router = Router()

router.use(requireAdminAuth)

router.get('/', listAdminStays)
router.get('/:id', getAdminStay)
router.post('/', createStay)
router.put('/:id', updateStay)
router.patch('/:id/status', updateStayStatus)
router.delete('/:id', deleteStay)

router.get('/:id/availability', getAdminStayCalendar)
router.put('/:id/availability/:date', putAdminStayAvailabilityOverride)
router.delete('/:id/availability/:date', deleteAdminStayAvailabilityOverride)

router.get('/:id/rates', listStayRates)
router.post('/:id/rates', createStayRate)
router.get('/:id/rates/preview', previewStayPrice)
router.put('/:id/rates/:rateId', updateStayRate)
router.patch('/:id/rates/:rateId/status', updateStayRateStatus)
router.delete('/:id/rates/:rateId', deleteStayRate)

export default router
