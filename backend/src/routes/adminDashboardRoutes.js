import { Router } from 'express'
import { getDashboardSummary } from '../controllers/adminDashboardController.js'
import { requireAdminAuth } from '../middleware/adminAuth.js'

const router = Router()

router.get('/summary', requireAdminAuth, getDashboardSummary)

export default router
