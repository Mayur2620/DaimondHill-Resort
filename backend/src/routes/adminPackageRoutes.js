import { Router } from 'express'
import {
  createPackage,
  deletePackage,
  getAdminPackage,
  listAdminPackages,
  updatePackage,
  updatePackageStatus,
} from '../controllers/packageController.js'
import { requireAdminAuth } from '../middleware/adminAuth.js'

const router = Router()

router.use(requireAdminAuth)

router.get('/', listAdminPackages)
router.get('/:id', getAdminPackage)
router.post('/', createPackage)
router.put('/:id', updatePackage)
router.patch('/:id/status', updatePackageStatus)
router.delete('/:id', deletePackage)

export default router
