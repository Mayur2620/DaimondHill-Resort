import multer from 'multer'

const MAX_IMAGE_SIZE = 5 * 1024 * 1024
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_IMAGE_SIZE, files: 1 },
  fileFilter: (_req, file, callback) => {
    if (!ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
      const error = new Error('Please upload a JPG, PNG or WebP image.')
      error.code = 'UNSUPPORTED_IMAGE_TYPE'
      return callback(error)
    }
    callback(null, true)
  },
})

// Convert Multer failures into stable, safe API responses. The backend also
// checks image signatures after this middleware, so a spoofed MIME type alone
// is not enough to upload an arbitrary file.
export function uploadSingleImage(req, res, next) {
  upload.single('image')(req, res, (error) => {
    if (!error) return next()
    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ success: false, message: 'Image must be smaller than 5 MB.' })
    }
    if (error.code === 'UNSUPPORTED_IMAGE_TYPE') {
      return res.status(400).json({ success: false, message: error.message })
    }
    return res.status(400).json({ success: false, message: 'Unable to process the image upload.' })
  })
}

export function hasSupportedImageSignature(buffer) {
  if (!Buffer.isBuffer(buffer)) return false

  const isJpeg =
    buffer.length >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff
  const isPng =
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  const isWebp =
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'

  return isJpeg || isPng || isWebp
}
