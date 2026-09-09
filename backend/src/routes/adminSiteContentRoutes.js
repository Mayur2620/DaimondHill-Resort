import { Router } from 'express'
import { getAdminSiteContent, updateAdminSiteContent } from '../controllers/siteContentController.js'
import { requireAdminAuth } from '../middleware/adminAuth.js'

const router = Router()

router.use(requireAdminAuth)

router.get('/', getAdminSiteContent)
router.put('/', updateAdminSiteContent)

export default router
