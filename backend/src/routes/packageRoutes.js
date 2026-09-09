import { Router } from 'express'
import { getPublicPackageBySlug, listPublicPackages } from '../controllers/packageController.js'

const router = Router()

router.get('/', listPublicPackages)
router.get('/:slug', getPublicPackageBySlug)

export default router
