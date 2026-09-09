import pool from '../config/db.js'
import { slugify } from '../utils/slugify.js'
import { validateDiningInput } from '../utils/diningValidators.js'
import { isManagedCloudinaryPublicId } from '../config/cloudinary.js'
import { deleteCloudinaryImage } from '../utils/uploadToCloudinary.js'

function mapPublicDiningItem(row) {
  return {
    id: row.id,
    title: row.title,
    slug: row.slug,
    shortDescription: row.short_description,
    description: row.description,
    imageUrl: row.image_url,
    isFeatured: Boolean(row.is_featured),
  }
}

function mapAdminDiningItem(row) {
  return {
    ...mapPublicDiningItem(row),
    imagePublicId: row.image_public_id,
    isActive: Boolean(row.is_active),
    sortOrder: row.sort_order,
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
      ? 'SELECT id FROM dining_items WHERE slug = ? AND id != ? LIMIT 1'
      : 'SELECT id FROM dining_items WHERE slug = ? LIMIT 1'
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

export async function listPublicDining(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM dining_items WHERE is_active = 1
       ORDER BY is_featured DESC, sort_order ASC, created_at DESC`,
    )
    res.json({ success: true, data: rows.map(mapPublicDiningItem) })
  } catch (error) {
    next(error)
  }
}

export async function getPublicDiningItemBySlug(req, res, next) {
  try {
    const slug = typeof req.params.slug === 'string' ? req.params.slug.trim().toLowerCase() : ''
    if (!slug) {
      return res.status(404).json({ success: false, message: 'Dining item not found.' })
    }

    const [rows] = await pool.query(
      'SELECT * FROM dining_items WHERE slug = ? AND is_active = 1 LIMIT 1',
      [slug],
    )
    const diningItem = rows[0]
    if (!diningItem) {
      return res.status(404).json({ success: false, message: 'Dining item not found.' })
    }

    res.json({ success: true, data: mapPublicDiningItem(diningItem) })
  } catch (error) {
    next(error)
  }
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export async function listAdminDining(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM dining_items ORDER BY is_featured DESC, sort_order ASC, created_at DESC',
    )
    res.json({ success: true, data: rows.map(mapAdminDiningItem) })
  } catch (error) {
    next(error)
  }
}

export async function getAdminDiningItem(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Dining item not found.' })

    const [rows] = await pool.query('SELECT * FROM dining_items WHERE id = ? LIMIT 1', [id])
    if (!rows[0]) return res.status(404).json({ success: false, message: 'Dining item not found.' })

    res.json({ success: true, data: mapAdminDiningItem(rows[0]) })
  } catch (error) {
    next(error)
  }
}

export async function createDiningItem(req, res, next) {
  try {
    const { errors, data } = validateDiningInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    if (data.imagePublicId && !isManagedCloudinaryPublicId(data.imagePublicId)) {
      return res.status(400).json({ success: false, message: 'Image reference is invalid.' })
    }

    const baseSlug = data.slug || slugify(data.title)
    if (!baseSlug) {
      return res.status(400).json({
        success: false,
        message: 'Unable to generate a slug from the dining item title — please provide one.',
      })
    }
    const uniqueSlug = await generateUniqueSlug(baseSlug)

    const [result] = await pool.query(
      `INSERT INTO dining_items
        (title, slug, short_description, description, image_url, image_public_id, is_featured, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.title,
        uniqueSlug,
        data.shortDescription,
        data.description,
        data.imageUrl,
        data.imagePublicId,
        data.isFeatured ? 1 : 0,
        data.isActive ? 1 : 0,
        data.sortOrder,
      ],
    )

    const [rows] = await pool.query('SELECT * FROM dining_items WHERE id = ? LIMIT 1', [result.insertId])

    res.status(201).json({
      success: true,
      message: 'Dining item created successfully.',
      data: mapAdminDiningItem(rows[0]),
    })
  } catch (error) {
    next(error)
  }
}

export async function updateDiningItem(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Dining item not found.' })

    const [existingRows] = await pool.query('SELECT * FROM dining_items WHERE id = ? LIMIT 1', [id])
    const existing = existingRows[0]
    if (!existing) return res.status(404).json({ success: false, message: 'Dining item not found.' })

    const { errors, data } = validateDiningInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    if (data.imagePublicId && !isManagedCloudinaryPublicId(data.imagePublicId)) {
      return res.status(400).json({ success: false, message: 'Image reference is invalid.' })
    }

    // Keep the existing slug unless the admin supplied a new one, or changed
    // the title (in which case we re-derive it) — and re-check uniqueness
    // only when the slug is actually changing.
    let finalSlug = existing.slug
    const requestedSlug = data.slug || (data.title !== existing.title ? slugify(data.title) : null)
    if (requestedSlug && requestedSlug !== existing.slug) {
      finalSlug = await generateUniqueSlug(requestedSlug, id)
    }

    await pool.query(
      `UPDATE dining_items SET
        title = ?, slug = ?, short_description = ?, description = ?, image_url = ?, image_public_id = ?, is_featured = ?, is_active = ?, sort_order = ?
       WHERE id = ?`,
      [
        data.title,
        finalSlug,
        data.shortDescription,
        data.description,
        data.imageUrl,
        data.imagePublicId,
        data.isFeatured ? 1 : 0,
        data.isActive ? 1 : 0,
        data.sortOrder,
        id,
      ],
    )

    const [rows] = await pool.query('SELECT * FROM dining_items WHERE id = ? LIMIT 1', [id])
    if (existing.image_public_id && existing.image_public_id !== data.imagePublicId) {
      await deleteCloudinaryImage(existing.image_public_id)
    }
    res.json({
      success: true,
      message: 'Dining item updated successfully.',
      data: mapAdminDiningItem(rows[0]),
    })
  } catch (error) {
    next(error)
  }
}

export async function updateDiningItemStatus(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Dining item not found.' })

    if (typeof req.body.isActive !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isActive must be true or false.' })
    }

    const [result] = await pool.query('UPDATE dining_items SET is_active = ? WHERE id = ?', [
      req.body.isActive ? 1 : 0,
      id,
    ])
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Dining item not found.' })
    }

    const [rows] = await pool.query('SELECT * FROM dining_items WHERE id = ? LIMIT 1', [id])
    res.json({ success: true, message: 'Dining item status updated.', data: mapAdminDiningItem(rows[0]) })
  } catch (error) {
    next(error)
  }
}

export async function deleteDiningItem(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Dining item not found.' })

    const [existingRows] = await pool.query(
      'SELECT image_public_id FROM dining_items WHERE id = ? LIMIT 1',
      [id],
    )
    const existing = existingRows[0]
    if (!existing) return res.status(404).json({ success: false, message: 'Dining item not found.' })

    const [result] = await pool.query('DELETE FROM dining_items WHERE id = ?', [id])
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Dining item not found.' })
    }

    await deleteCloudinaryImage(existing.image_public_id)

    res.json({ success: true, message: 'Dining item deleted successfully.' })
  } catch (error) {
    next(error)
  }
}
