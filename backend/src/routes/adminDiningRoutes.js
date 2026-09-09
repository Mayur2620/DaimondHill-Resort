import { Router } from 'express'
import {
  createDiningItem,
  deleteDiningItem,
  getAdminDiningItem,
  listAdminDining,
  updateDiningItem,
  updateDiningItemStatus,
} from '../controllers/diningController.js'
import { requireAdminAuth } from '../middleware/adminAuth.js'

const router = Router()

router.use(requireAdminAuth)

router.get('/', listAdminDining)
router.get('/:id', getAdminDiningItem)
router.post('/', createDiningItem)
router.put('/:id', updateDiningItem)
router.patch('/:id/status', updateDiningItemStatus)
router.delete('/:id', deleteDiningItem)

export default router
