import { Router } from 'express'
import {
  createGalleryItem,
  deleteGalleryItem,
  getAdminGalleryItem,
  listAdminGallery,
  updateGalleryItem,
  updateGalleryItemStatus,
} from '../controllers/galleryController.js'
import { requireAdminAuth } from '../middleware/adminAuth.js'

const router = Router()

router.use(requireAdminAuth)

router.get('/', listAdminGallery)
router.get('/:id', getAdminGalleryItem)
router.post('/', createGalleryItem)
router.put('/:id', updateGalleryItem)
router.patch('/:id/status', updateGalleryItemStatus)
router.delete('/:id', deleteGalleryItem)

export default router
