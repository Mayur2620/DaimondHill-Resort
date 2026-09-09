import pool from '../config/db.js'
import { slugify } from '../utils/slugify.js'
import { validateStayInput } from '../utils/stayValidators.js'
import { isManagedCloudinaryPublicId } from '../config/cloudinary.js'
import { deleteCloudinaryImage } from '../utils/uploadToCloudinary.js'

function mapPublicStay(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    shortDescription: row.short_description,
    description: row.description,
    guestCapacity: row.guest_capacity,
    stayType: row.stay_type,
    featuredImage: row.featured_image,
    isFeatured: Boolean(row.is_featured),
    pricingEnabled: Boolean(row.pricing_enabled),
    // "From" price for list/card display — the lower of base/weekend, since
    // that's the floor a guest could actually pay; seasonal rates are only
    // resolved once real dates are selected (GET /api/pricing/stay).
    basePrice: row.base_price !== null ? Number(row.base_price) : null,
    weekendPrice: row.weekend_price !== null ? Number(row.weekend_price) : null,
    priceUnit: row.price_unit,
  }
}

function mapAdminStay(row) {
  return {
    ...mapPublicStay(row),
    featuredImagePublicId: row.featured_image_public_id,
    isActive: Boolean(row.is_active),
    sortOrder: row.sort_order,
    inventoryEnabled: Boolean(row.inventory_enabled),
    totalUnits: row.total_units,
    taxPercentage: row.tax_percentage !== null ? Number(row.tax_percentage) : null,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function parseId(rawId) {
  const id = Number.parseInt(rawId, 10)
  return Number.isInteger(id) && id > 0 ? id : null
}

// Finds a slug that isn't already used by another row, appending -2, -3, ...
// as needed. `excludeId` lets an update keep its own current slug.
async function generateUniqueSlug(baseSlug, excludeId = null) {
  let candidate = baseSlug
  let suffix = 2

  for (;;) {
    const query = excludeId
      ? 'SELECT id FROM stays WHERE slug = ? AND id != ? LIMIT 1'
      : 'SELECT id FROM stays WHERE slug = ? LIMIT 1'
    const params = excludeId ? [candidate, excludeId] : [candidate]
    const [rows] = await pool.query(query, params)

    if (rows.length === 0) return candidate
    candidate = `${baseSlug}-${suffix}`
    suffix += 1
  }
}

// ---------------------------------------------------------------------------
// Public
// ---------------------------------------------------------------------------

export async function listPublicStays(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM stays WHERE is_active = 1
       ORDER BY is_featured DESC, sort_order ASC, created_at DESC`,
    )
    res.json({ success: true, data: rows.map(mapPublicStay) })
  } catch (error) {
    next(error)
  }
}

export async function getPublicStayBySlug(req, res, next) {
  try {
    const slug = typeof req.params.slug === 'string' ? req.params.slug.trim().toLowerCase() : ''
    if (!slug) {
      return res.status(404).json({ success: false, message: 'Stay not found.' })
    }

    const [rows] = await pool.query('SELECT * FROM stays WHERE slug = ? AND is_active = 1 LIMIT 1', [
      slug,
    ])
    const stay = rows[0]
    if (!stay) {
      return res.status(404).json({ success: false, message: 'Stay not found.' })
    }

    res.json({ success: true, data: mapPublicStay(stay) })
  } catch (error) {
    next(error)
  }
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export async function listAdminStays(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM stays ORDER BY is_featured DESC, sort_order ASC, created_at DESC',
    )
    res.json({ success: true, data: rows.map(mapAdminStay) })
  } catch (error) {
    next(error)
  }
}

export async function getAdminStay(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Stay not found.' })

    const [rows] = await pool.query('SELECT * FROM stays WHERE id = ? LIMIT 1', [id])
    if (!rows[0]) return res.status(404).json({ success: false, message: 'Stay not found.' })

    res.json({ success: true, data: mapAdminStay(rows[0]) })
  } catch (error) {
    next(error)
  }
}

export async function createStay(req, res, next) {
  try {
    const { errors, data } = validateStayInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    if (data.featuredImagePublicId && !isManagedCloudinaryPublicId(data.featuredImagePublicId)) {
      return res.status(400).json({ success: false, message: 'Featured image reference is invalid.' })
    }

    const baseSlug = data.slug || slugify(data.name)
    if (!baseSlug) {
      return res.status(400).json({
        success: false,
        message: 'Unable to generate a slug from the stay name — please provide one.',
      })
    }
    const uniqueSlug = await generateUniqueSlug(baseSlug)

    const [result] = await pool.query(
      `INSERT INTO stays
        (name, slug, short_description, description, guest_capacity, stay_type, featured_image, featured_image_public_id, is_featured, is_active, sort_order, inventory_enabled, total_units, pricing_enabled, base_price, weekend_price, price_unit, tax_percentage)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        uniqueSlug,
        data.shortDescription,
        data.description,
        data.guestCapacity,
        data.stayType,
        data.featuredImage,
        data.featuredImagePublicId,
        data.isFeatured ? 1 : 0,
        data.isActive ? 1 : 0,
        data.sortOrder,
        data.inventoryEnabled ? 1 : 0,
        data.totalUnits,
        data.pricingEnabled ? 1 : 0,
        data.basePrice,
        data.weekendPrice,
        data.priceUnit,
        data.taxPercentage,
      ],
    )

    const [rows] = await pool.query('SELECT * FROM stays WHERE id = ? LIMIT 1', [result.insertId])

    res.status(201).json({
      success: true,
      message: 'Stay created successfully.',
      data: mapAdminStay(rows[0]),
    })
  } catch (error) {
    next(error)
  }
}

export async function updateStay(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Stay not found.' })

    const [existingRows] = await pool.query('SELECT * FROM stays WHERE id = ? LIMIT 1', [id])
    const existing = existingRows[0]
    if (!existing) return res.status(404).json({ success: false, message: 'Stay not found.' })

    const { errors, data } = validateStayInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    if (data.featuredImagePublicId && !isManagedCloudinaryPublicId(data.featuredImagePublicId)) {
      return res.status(400).json({ success: false, message: 'Featured image reference is invalid.' })
    }

    // Keep the existing slug unless the admin supplied a new one, or changed
    // the name (in which case we re-derive it) — and re-check uniqueness only
    // when the slug is actually changing.
    let finalSlug = existing.slug
    const requestedSlug = data.slug || (data.name !== existing.name ? slugify(data.name) : null)
    if (requestedSlug && requestedSlug !== existing.slug) {
      finalSlug = await generateUniqueSlug(requestedSlug, id)
    }

    await pool.query(
      `UPDATE stays SET
        name = ?, slug = ?, short_description = ?, description = ?, guest_capacity = ?,
        stay_type = ?, featured_image = ?, featured_image_public_id = ?, is_featured = ?, is_active = ?, sort_order = ?,
        inventory_enabled = ?, total_units = ?, pricing_enabled = ?, base_price = ?, weekend_price = ?, price_unit = ?, tax_percentage = ?
       WHERE id = ?`,
      [
        data.name,
        finalSlug,
        data.shortDescription,
        data.description,
        data.guestCapacity,
        data.stayType,
        data.featuredImage,
        data.featuredImagePublicId,
        data.isFeatured ? 1 : 0,
        data.isActive ? 1 : 0,
        data.sortOrder,
        data.inventoryEnabled ? 1 : 0,
        data.totalUnits,
        data.pricingEnabled ? 1 : 0,
        data.basePrice,
        data.weekendPrice,
        data.priceUnit,
        data.taxPercentage,
        id,
      ],
    )

    const [rows] = await pool.query('SELECT * FROM stays WHERE id = ? LIMIT 1', [id])
    if (
      existing.featured_image_public_id &&
      existing.featured_image_public_id !== data.featuredImagePublicId
    ) {
      await deleteCloudinaryImage(existing.featured_image_public_id)
    }
    res.json({ success: true, message: 'Stay updated successfully.', data: mapAdminStay(rows[0]) })
  } catch (error) {
    next(error)
  }
}

export async function updateStayStatus(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Stay not found.' })

    if (typeof req.body.isActive !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isActive must be true or false.' })
    }

    const [result] = await pool.query('UPDATE stays SET is_active = ? WHERE id = ?', [
      req.body.isActive ? 1 : 0,
      id,
    ])
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Stay not found.' })
    }

    const [rows] = await pool.query('SELECT * FROM stays WHERE id = ? LIMIT 1', [id])
    res.json({ success: true, message: 'Stay status updated.', data: mapAdminStay(rows[0]) })
  } catch (error) {
    next(error)
  }
}

export async function deleteStay(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Stay not found.' })

    const [existingRows] = await pool.query(
      'SELECT featured_image_public_id FROM stays WHERE id = ? LIMIT 1',
      [id],
    )
    const existing = existingRows[0]
    if (!existing) return res.status(404).json({ success: false, message: 'Stay not found.' })

    let result
    try {
      ;[result] = await pool.query('DELETE FROM stays WHERE id = ?', [id])
    } catch (error) {
      // This stay has booking history (fk_bookings_stay is ON DELETE RESTRICT
      // on purpose — bookings must never be silently lost). Deactivating is
      // the correct way to retire a stay that guests have already booked.
      if (error.code === 'ER_ROW_IS_REFERENCED_2' || error.errno === 1451) {
        return res.status(409).json({
          success: false,
          message: 'This stay has booking history and cannot be deleted. Deactivate it instead.',
        })
      }
      throw error
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Stay not found.' })
    }

    await deleteCloudinaryImage(existing.featured_image_public_id)

    res.json({ success: true, message: 'Stay deleted successfully.' })
  } catch (error) {
    next(error)
  }
}
