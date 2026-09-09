import { Readable } from 'node:stream'
import cloudinary, { isCloudinaryConfigured, isManagedCloudinaryPublicId } from '../config/cloudinary.js'

export class CloudinaryConfigurationError extends Error {
  constructor() {
    super('Cloudinary is not configured.')
  }
}

export function uploadToCloudinary(buffer, folder) {
  if (!isCloudinaryConfigured()) {
    return Promise.reject(new CloudinaryConfigurationError())
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        allowed_formats: ['jpg', 'png', 'webp'],
        use_filename: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error || !result?.secure_url || !result?.public_id) {
          reject(error || new Error('Cloudinary did not return an uploaded image.'))
          return
        }
        resolve({
          secureUrl: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
        })
      },
    )

    Readable.from(buffer).pipe(stream)
  })
}

export async function deleteCloudinaryImage(publicId) {
  if (!isCloudinaryConfigured() || !isManagedCloudinaryPublicId(publicId)) return false

  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image', invalidate: true })
    return true
  } catch (error) {
    // Cleanup happens after a successful database change; never turn a good
    // user action into a failed request because the remote cleanup failed.
    console.error('[cloudinary cleanup failed]', error.message)
    return false
  }
}
