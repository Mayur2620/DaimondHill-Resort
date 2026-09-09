const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const URL_PATTERN = /^https?:\/\/.+/i
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

function isValidDateString(value) {
  if (!DATE_PATTERN.test(value)) return false
  return !Number.isNaN(new Date(`${value}T00:00:00Z`).getTime())
}

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

/**
 * Validates and normalizes an admin package create/update submission.
 * Returns { errors: string[], data: object }. `data.slug` is only present
 * when the caller explicitly supplied one — the controller generates one
 * from the name otherwise.
 */
export function validatePackageInput(body = {}) {
  const errors = []
  const data = {}

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  if (!name) {
    errors.push('Package name is required.')
  } else if (name.length > 150) {
    errors.push('Package name must be under 150 characters.')
  } else {
    data.name = name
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

  if (body.price !== undefined && body.price !== null && String(body.price).trim() !== '') {
    const price = Number(body.price)
    if (!Number.isFinite(price) || price <= 0) {
      errors.push('Price must be a positive number.')
    } else {
      data.price = roundMoney(price)
    }
  } else {
    data.price = null
  }

  const priceLabel = typeof body.priceLabel === 'string' ? body.priceLabel.trim() : ''
  if (priceLabel.length > 80) {
    errors.push('Price label must be under 80 characters.')
  }
  data.priceLabel = priceLabel || null

  const validFrom = typeof body.validFrom === 'string' ? body.validFrom.trim() : ''
  if (validFrom) {
    if (!isValidDateString(validFrom)) {
      errors.push('Valid-from date is invalid.')
    } else {
      data.validFrom = validFrom
    }
  } else {
    data.validFrom = null
  }

  const validUntil = typeof body.validUntil === 'string' ? body.validUntil.trim() : ''
  if (validUntil) {
    if (!isValidDateString(validUntil)) {
      errors.push('Valid-until date is invalid.')
    } else {
      data.validUntil = validUntil
    }
  } else {
    data.validUntil = null
  }

  if (data.validFrom && data.validUntil && data.validUntil < data.validFrom) {
    errors.push('Valid-until date must be on or after the valid-from date.')
  }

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
