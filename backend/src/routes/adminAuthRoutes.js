import { Router } from 'express'
import { getCurrentAdmin, login } from '../controllers/adminAuthController.js'
import { requireAdminAuth } from '../middleware/adminAuth.js'
import { adminLoginLimiter } from '../middleware/rateLimiters.js'

const router = Router()

router.post('/login', adminLoginLimiter, login)
router.get('/me', requireAdminAuth, getCurrentAdmin)

export default router
