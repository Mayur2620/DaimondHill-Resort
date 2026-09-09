import { Router } from 'express'
import {
  createExperience,
  deleteExperience,
  getAdminExperience,
  listAdminExperiences,
  updateExperience,
  updateExperienceStatus,
} from '../controllers/experienceController.js'
import { requireAdminAuth } from '../middleware/adminAuth.js'

const router = Router()

router.use(requireAdminAuth)

router.get('/', listAdminExperiences)
router.get('/:id', getAdminExperience)
router.post('/', createExperience)
router.put('/:id', updateExperience)
router.patch('/:id/status', updateExperienceStatus)
router.delete('/:id', deleteExperience)

export default router
