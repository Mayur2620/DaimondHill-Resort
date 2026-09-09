import { cloudinaryFolders, isCloudinaryConfigured } from '../config/cloudinary.js'
import { hasSupportedImageSignature } from '../middleware/upload.js'
import { CloudinaryConfigurationError, uploadToCloudinary } from '../utils/uploadToCloudinary.js'

function createUploadHandler(folder) {
  return async (req, res, next) => {
    try {
      if (!isCloudinaryConfigured()) {
        return res.status(503).json({
          success: false,
          message: 'Unable to upload the image right now. Please try again.',
        })
      }

      if (!req.file) {
        return res.status(400).json({ success: false, message: 'Please choose an image to upload.' })
      }

      if (!hasSupportedImageSignature(req.file.buffer)) {
        return res.status(400).json({
          success: false,
          message: 'Please upload a JPG, PNG or WebP image.',
        })
      }

      const image = await uploadToCloudinary(req.file.buffer, folder)
      return res.status(201).json({
        success: true,
        data: {
          url: image.secureUrl,
          publicId: image.publicId,
          width: image.width,
          height: image.height,
          format: image.format,
        },
      })
    } catch (error) {
      if (error instanceof CloudinaryConfigurationError) {
        return res.status(503).json({
          success: false,
          message: 'Unable to upload the image right now. Please try again.',
        })
      }
      console.error('[cloudinary upload failed]', error.message)
      return res.status(502).json({
        success: false,
        message: 'Unable to upload the image right now. Please try again.',
      })
    }
  }
}

export const uploadStayImage = createUploadHandler(cloudinaryFolders.stays)
export const uploadGalleryImage = createUploadHandler(cloudinaryFolders.gallery)
export const uploadExperienceImage = createUploadHandler(cloudinaryFolders.experiences)
export const uploadDiningImage = createUploadHandler(cloudinaryFolders.dining)
export const uploadSiteImage = createUploadHandler(cloudinaryFolders.site)
export const uploadPackageImage = createUploadHandler(cloudinaryFolders.packages)
