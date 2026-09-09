import { Router } from 'express'
import { getPublicAvailability } from '../controllers/availabilityController.js'

const router = Router()

router.get('/', getPublicAvailability)

export default router
