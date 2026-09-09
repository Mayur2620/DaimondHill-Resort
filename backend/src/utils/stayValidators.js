const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const URL_PATTERN = /^https?:\/\/.+/i

function roundMoney(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

/**
 * Validates and normalizes an admin stay create/update submission.
 * Returns { errors: string[], data: object }. `data.slug` is only present
 * when the caller explicitly supplied one — the controller generates one
 * from the name otherwise.
 */
export function validateStayInput(body = {}) {
  const errors = []
  const data = {}

  const name = typeof body.name === 'string' ? body.name.trim() : ''
  if (!name) {
    errors.push('Stay name is required.')
  } else if (name.length > 150) {
    errors.push('Stay name must be under 150 characters.')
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

  if (
    body.guestCapacity !== undefined &&
    body.guestCapacity !== null &&
    String(body.guestCapacity).trim() !== ''
  ) {
    const guestCapacity = Number(body.guestCapacity)
    if (!Number.isInteger(guestCapacity) || guestCapacity < 1 || guestCapacity > 100) {
      errors.push('Guest capacity must be a positive whole number.')
    } else {
      data.guestCapacity = guestCapacity
    }
  } else {
    data.guestCapacity = null
  }

  const stayType = typeof body.stayType === 'string' ? body.stayType.trim() : ''
  if (stayType.length > 80) {
    errors.push('Stay type must be under 80 characters.')
  }
  data.stayType = stayType || null

  const featuredImage = typeof body.featuredImage === 'string' ? body.featuredImage.trim() : ''
  if (featuredImage) {
    if (featuredImage.length > 500 || !URL_PATTERN.test(featuredImage)) {
      errors.push('Featured image must be a valid URL.')
    } else {
      data.featuredImage = featuredImage
    }
  } else {
    data.featuredImage = null
  }

  const featuredImagePublicId =
    typeof body.featuredImagePublicId === 'string' ? body.featuredImagePublicId.trim() : ''
  if (featuredImagePublicId.length > 255) {
    errors.push('Featured image reference is invalid.')
  }
  data.featuredImagePublicId = featuredImagePublicId || null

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

  // Inventory is opt-in — when disabled, total_units stays null and the
  // stay is treated as "contact for availability" everywhere else.
  data.inventoryEnabled = Boolean(body.inventoryEnabled)
  if (data.inventoryEnabled) {
    const totalUnits = Number(body.totalUnits)
    if (!Number.isInteger(totalUnits) || totalUnits < 1 || totalUnits > 500) {
      errors.push('Total units must be a positive whole number when inventory is enabled.')
    } else {
      data.totalUnits = totalUnits
    }
  } else {
    data.totalUnits = null
  }

  // Pricing is opt-in too — when disabled, the stay stays "Contact for
  // Price" everywhere public-facing. price_unit is fixed to 'per_night'
  // for now (see PART 13 of the phase spec this implements) — no UI or
  // API surface exposes another value yet.
  data.pricingEnabled = Boolean(body.pricingEnabled)
  data.priceUnit = 'per_night'

  if (data.pricingEnabled) {
    const basePrice = Number(body.basePrice)
    if (!Number.isFinite(basePrice) || basePrice <= 0) {
      errors.push('Base price must be a positive number when pricing is enabled.')
    } else {
      data.basePrice = roundMoney(basePrice)
    }
  } else {
    data.basePrice = null
  }

  if (body.weekendPrice !== undefined && body.weekendPrice !== null && String(body.weekendPrice).trim() !== '') {
    const weekendPrice = Number(body.weekendPrice)
    if (!Number.isFinite(weekendPrice) || weekendPrice <= 0) {
      errors.push('Weekend price must be a positive number.')
    } else {
      data.weekendPrice = roundMoney(weekendPrice)
    }
  } else {
    data.weekendPrice = null
  }

  if (body.taxPercentage !== undefined && body.taxPercentage !== null && String(body.taxPercentage).trim() !== '') {
    const taxPercentage = Number(body.taxPercentage)
    if (!Number.isFinite(taxPercentage) || taxPercentage < 0 || taxPercentage > 100) {
      errors.push('Tax percentage must be between 0 and 100.')
    } else {
      data.taxPercentage = taxPercentage
    }
  } else {
    data.taxPercentage = null
  }

  return { errors, data }
}
