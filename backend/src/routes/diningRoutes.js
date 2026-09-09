import { Router } from 'express'
import { getPublicDiningItemBySlug, listPublicDining } from '../controllers/diningController.js'

const router = Router()

router.get('/', listPublicDining)
router.get('/:slug', getPublicDiningItemBySlug)

export default router
