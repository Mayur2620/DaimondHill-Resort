import { Router } from 'express'
import { getPublicSiteContent, getPublicSiteContentByKey } from '../controllers/siteContentController.js'

const router = Router()

router.get('/', getPublicSiteContent)
router.get('/:key', getPublicSiteContentByKey)

export default router
