import { Router } from 'express'
import {
  uploadDiningImage,
  uploadExperienceImage,
  uploadGalleryImage,
  uploadPackageImage,
  uploadSiteImage,
  uploadStayImage,
} from '../controllers/adminUploadController.js'
import { requireAdminAuth } from '../middleware/adminAuth.js'
import { uploadSingleImage } from '../middleware/upload.js'

const router = Router()

router.use(requireAdminAuth)
router.post('/stay', uploadSingleImage, uploadStayImage)
router.post('/gallery', uploadSingleImage, uploadGalleryImage)
router.post('/experience', uploadSingleImage, uploadExperienceImage)
router.post('/dining', uploadSingleImage, uploadDiningImage)
router.post('/site', uploadSingleImage, uploadSiteImage)
router.post('/package', uploadSingleImage, uploadPackageImage)

export default router
