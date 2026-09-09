import { Router } from 'express'
import { getPublicStayPrice } from '../controllers/pricingController.js'

const router = Router()

router.get('/stay', getPublicStayPrice)

export default router
