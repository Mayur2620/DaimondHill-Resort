import pool from '../config/db.js'
import { ALLOWED_GALLERY_CATEGORIES, validateGalleryInput } from '../utils/galleryValidators.js'
import { isManagedCloudinaryPublicId } from '../config/cloudinary.js'
import { deleteCloudinaryImage } from '../utils/uploadToCloudinary.js'

function mapPublicGalleryItem(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    imageUrl: row.image_url,
    altText: row.alt_text,
    isFeatured: Boolean(row.is_featured),
  }
}

function mapAdminGalleryItem(row) {
  return {
    ...mapPublicGalleryItem(row),
    imagePublicId: row.image_public_id,
    sortOrder: row.sort_order,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function parseId(rawId) {
  const id = Number.parseInt(rawId, 10)
  return Number.isInteger(id) && id > 0 ? id : null
}

// ---------------------------------------------------------------------------
// Public
// ---------------------------------------------------------------------------

export async function listPublicGallery(req, res, next) {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : ''
    if (category && !ALLOWED_GALLERY_CATEGORIES.includes(category)) {
      return res.status(400).json({ success: false, message: 'Invalid gallery category.' })
    }

    const where = ['is_active = 1']
    const params = []
    if (category) {
      where.push('category = ?')
      params.push(category)
    }

    const [rows] = await pool.query(
      `SELECT * FROM gallery_images WHERE ${where.join(' AND ')}
       ORDER BY is_featured DESC, sort_order ASC, created_at DESC`,
      params,
    )
    res.json({ success: true, data: rows.map(mapPublicGalleryItem) })
  } catch (error) {
    next(error)
  }
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export async function listAdminGallery(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM gallery_images ORDER BY is_featured DESC, sort_order ASC, created_at DESC',
    )
    res.json({ success: true, data: rows.map(mapAdminGalleryItem) })
  } catch (error) {
    next(error)
  }
}

export async function getAdminGalleryItem(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Gallery image not found.' })

    const [rows] = await pool.query('SELECT * FROM gallery_images WHERE id = ? LIMIT 1', [id])
    if (!rows[0]) return res.status(404).json({ success: false, message: 'Gallery image not found.' })

    res.json({ success: true, data: mapAdminGalleryItem(rows[0]) })
  } catch (error) {
    next(error)
  }
}

export async function createGalleryItem(req, res, next) {
  try {
    const { errors, data } = validateGalleryInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    if (data.imagePublicId && !isManagedCloudinaryPublicId(data.imagePublicId)) {
      return res.status(400).json({ success: false, message: 'Image reference is invalid.' })
    }

    const [result] = await pool.query(
      `INSERT INTO gallery_images
        (title, category, image_url, image_public_id, alt_text, sort_order, is_featured, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.title,
        data.category,
        data.imageUrl,
        data.imagePublicId,
        data.altText,
        data.sortOrder,
        data.isFeatured ? 1 : 0,
        data.isActive ? 1 : 0,
      ],
    )

    const [rows] = await pool.query('SELECT * FROM gallery_images WHERE id = ? LIMIT 1', [
      result.insertId,
    ])

    res.status(201).json({
      success: true,
      message: 'Gallery image added successfully.',
      data: mapAdminGalleryItem(rows[0]),
    })
  } catch (error) {
    next(error)
  }
}

export async function updateGalleryItem(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Gallery image not found.' })

    const [existingRows] = await pool.query('SELECT * FROM gallery_images WHERE id = ? LIMIT 1', [id])
    if (!existingRows[0]) {
      return res.status(404).json({ success: false, message: 'Gallery image not found.' })
    }

    const { errors, data } = validateGalleryInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    if (data.imagePublicId && !isManagedCloudinaryPublicId(data.imagePublicId)) {
      return res.status(400).json({ success: false, message: 'Image reference is invalid.' })
    }

    await pool.query(
      `UPDATE gallery_images SET
        title = ?, category = ?, image_url = ?, image_public_id = ?, alt_text = ?, sort_order = ?, is_featured = ?, is_active = ?
       WHERE id = ?`,
      [
        data.title,
        data.category,
        data.imageUrl,
        data.imagePublicId,
        data.altText,
        data.sortOrder,
        data.isFeatured ? 1 : 0,
        data.isActive ? 1 : 0,
        id,
      ],
    )

    const [rows] = await pool.query('SELECT * FROM gallery_images WHERE id = ? LIMIT 1', [id])
    if (existingRows[0].image_public_id && existingRows[0].image_public_id !== data.imagePublicId) {
      await deleteCloudinaryImage(existingRows[0].image_public_id)
    }
    res.json({
      success: true,
      message: 'Gallery image updated successfully.',
      data: mapAdminGalleryItem(rows[0]),
    })
  } catch (error) {
    next(error)
  }
}

export async function updateGalleryItemStatus(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Gallery image not found.' })

    if (typeof req.body.isActive !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isActive must be true or false.' })
    }

    const [result] = await pool.query('UPDATE gallery_images SET is_active = ? WHERE id = ?', [
      req.body.isActive ? 1 : 0,
      id,
    ])
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Gallery image not found.' })
    }

    const [rows] = await pool.query('SELECT * FROM gallery_images WHERE id = ? LIMIT 1', [id])
    res.json({ success: true, message: 'Gallery image status updated.', data: mapAdminGalleryItem(rows[0]) })
  } catch (error) {
    next(error)
  }
}

export async function deleteGalleryItem(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Gallery image not found.' })

    const [existingRows] = await pool.query(
      'SELECT image_public_id FROM gallery_images WHERE id = ? LIMIT 1',
      [id],
    )
    const existing = existingRows[0]
    if (!existing) return res.status(404).json({ success: false, message: 'Gallery image not found.' })

    const [result] = await pool.query('DELETE FROM gallery_images WHERE id = ?', [id])
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Gallery image not found.' })
    }

    await deleteCloudinaryImage(existing.image_public_id)

    res.json({ success: true, message: 'Gallery image deleted successfully.' })
  } catch (error) {
    next(error)
  }
}
