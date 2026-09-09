import { Router } from 'express'
import { getPublicExperienceBySlug, listPublicExperiences } from '../controllers/experienceController.js'

const router = Router()

router.get('/', listPublicExperiences)
router.get('/:slug', getPublicExperienceBySlug)

export default router
