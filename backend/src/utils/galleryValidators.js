const URL_PATTERN = /^https?:\/\/.+/i

export const ALLOWED_GALLERY_CATEGORIES = [
  'resort',
  'stay',
  'trekking',
  'jungle-safari',
  'camping',
  'food',
  'nature',
]

/**
 * Validates and normalizes an admin gallery image create/update submission.
 * Returns { errors: string[], data: object }.
 */
export function validateGalleryInput(body = {}) {
  const errors = []
  const data = {}

  const title = typeof body.title === 'string' ? body.title.trim() : ''
  if (!title) {
    errors.push('Title is required.')
  } else if (title.length > 150) {
    errors.push('Title must be under 150 characters.')
  } else {
    data.title = title
  }

  const category = typeof body.category === 'string' ? body.category.trim() : ''
  if (!category) {
    errors.push('Category is required.')
  } else if (!ALLOWED_GALLERY_CATEGORIES.includes(category)) {
    errors.push('Please select a valid category.')
  } else {
    data.category = category
  }

  const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : ''
  if (!imageUrl) {
    errors.push('Image URL is required.')
  } else if (imageUrl.length > 500 || !URL_PATTERN.test(imageUrl)) {
    errors.push('Image URL must be a valid URL.')
  } else {
    data.imageUrl = imageUrl
  }

  const imagePublicId = typeof body.imagePublicId === 'string' ? body.imagePublicId.trim() : ''
  if (imagePublicId.length > 255) {
    errors.push('Image reference is invalid.')
  }
  data.imagePublicId = imagePublicId || null

  const altText = typeof body.altText === 'string' ? body.altText.trim() : ''
  if (altText.length > 255) {
    errors.push('Alt text must be under 255 characters.')
  }
  data.altText = altText || null

  if (body.sortOrder !== undefined && body.sortOrder !== null && String(body.sortOrder).trim() !== '') {
    const sortOrder = Number(body.sortOrder)
    if (!Number.isInteger(sortOrder)) {
      errors.push('Sort order must be a whole number.')
    } else {
      data.sortOrder = sortOrder
    }
  } else {
    data.sortOrder = 0
  }

  data.isFeatured = Boolean(body.isFeatured)
  data.isActive = body.isActive === undefined ? true : Boolean(body.isActive)

  return { errors, data }
}
