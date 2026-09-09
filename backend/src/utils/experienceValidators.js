const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const URL_PATTERN = /^https?:\/\/.+/i

/**
 * Validates and normalizes an admin experience create/update submission.
 * Returns { errors: string[], data: object }. `data.slug` is only present
 * when the caller explicitly supplied one — the controller generates one
 * from the title otherwise.
 */
export function validateExperienceInput(body = {}) {
  const errors = []
  const data = {}

  const title = typeof body.title === 'string' ? body.title.trim() : ''
  if (!title) {
    errors.push('Experience title is required.')
  } else if (title.length > 150) {
    errors.push('Experience title must be under 150 characters.')
  } else {
    data.title = title
  }

  const slug = typeof body.slug === 'string' ? body.slug.trim().toLowerCase() : ''
  if (slug) {
    if (slug.length > 160 || !SLUG_PATTERN.test(slug)) {
      errors.push('Slug must contain only lowercase letters, numbers and hyphens.')
    } else {
      data.slug = slug
    }
  }

  const shortDescription = typeof body.shortDescription === 'string' ? body.shortDescription.trim() : ''
  if (shortDescription.length > 255) {
    errors.push('Short description must be under 255 characters.')
  }
  data.shortDescription = shortDescription || null

  const description = typeof body.description === 'string' ? body.description.trim() : ''
  if (description.length > 5000) {
    errors.push('Description must be under 5000 characters.')
  }
  data.description = description || null

  const imageUrl = typeof body.imageUrl === 'string' ? body.imageUrl.trim() : ''
  if (imageUrl) {
    if (imageUrl.length > 500 || !URL_PATTERN.test(imageUrl)) {
      errors.push('Image must be a valid URL.')
    } else {
      data.imageUrl = imageUrl
    }
  } else {
    data.imageUrl = null
  }

  const imagePublicId = typeof body.imagePublicId === 'string' ? body.imagePublicId.trim() : ''
  if (imagePublicId.length > 255) {
    errors.push('Image reference is invalid.')
  }
  data.imagePublicId = imagePublicId || null

  data.isFeatured = Boolean(body.isFeatured)
  data.isActive = body.isActive === undefined ? true : Boolean(body.isActive)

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

  return { errors, data }
}
