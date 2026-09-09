const CLOUDINARY_UPLOAD_MARKER = '/image/upload/'

// Inserts Cloudinary's automatic-format/automatic-quality delivery flags
// (and, optionally, a responsive width cap) into an existing Cloudinary
// delivery URL — no re-upload, no new stored asset, just a different
// delivery transformation computed on the fly by Cloudinary's CDN the first
// time each variant is requested. Any non-Cloudinary URL (the Unsplash
// placeholders still used for a few not-yet-replaced content images) is
// returned unchanged.
export function optimizeCloudinaryUrl(url, { width } = {}) {
  if (typeof url !== 'string' || !url.includes(CLOUDINARY_UPLOAD_MARKER)) return url

  const transformations = ['f_auto', 'q_auto']
  if (width) transformations.push(`w_${width}`, 'c_limit')

  return url.replace(CLOUDINARY_UPLOAD_MARKER, `${CLOUDINARY_UPLOAD_MARKER}${transformations.join(',')}/`)
}
