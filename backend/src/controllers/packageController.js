import pool from '../config/db.js'
import { slugify } from '../utils/slugify.js'
import { validatePackageInput } from '../utils/packageValidators.js'
import { isManagedCloudinaryPublicId } from '../config/cloudinary.js'
import { deleteCloudinaryImage } from '../utils/uploadToCloudinary.js'

function mapPublicPackage(row) {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    shortDescription: row.short_description,
    description: row.description,
    imageUrl: row.image_url,
    price: row.price !== null ? Number(row.price) : null,
    priceLabel: row.price_label,
    validFrom: row.valid_from,
    validUntil: row.valid_until,
    isFeatured: Boolean(row.is_featured),
  }
}

function mapAdminPackage(row) {
  return {
    ...mapPublicPackage(row),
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
      ? 'SELECT id FROM packages WHERE slug = ? AND id != ? LIMIT 1'
      : 'SELECT id FROM packages WHERE slug = ? LIMIT 1'
    const params = excludeId ? [candidate, excludeId] : [candidate]
    const [rows] = await pool.query(query, params)

    if (rows.length === 0) return candidate
    candidate = `${baseSlug}-${suffix}`
    suffix += 1
  }
}

// ---------------------------------------------------------------------------
// Public — only active, currently-valid packages (expired/future-dated
// packages are hidden; a NULL valid_from/valid_until side stays evergreen).
// ---------------------------------------------------------------------------

const PUBLIC_VALIDITY_CLAUSE =
  'is_active = 1 AND (valid_from IS NULL OR valid_from <= CURDATE()) AND (valid_until IS NULL OR valid_until >= CURDATE())'

export async function listPublicPackages(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT * FROM packages WHERE ${PUBLIC_VALIDITY_CLAUSE}
       ORDER BY is_featured DESC, sort_order ASC, created_at DESC`,
    )
    res.json({ success: true, data: rows.map(mapPublicPackage) })
  } catch (error) {
    next(error)
  }
}

export async function getPublicPackageBySlug(req, res, next) {
  try {
    const slug = typeof req.params.slug === 'string' ? req.params.slug.trim().toLowerCase() : ''
    if (!slug) {
      return res.status(404).json({ success: false, message: 'Package not found.' })
    }

    const [rows] = await pool.query(
      `SELECT * FROM packages WHERE slug = ? AND ${PUBLIC_VALIDITY_CLAUSE} LIMIT 1`,
      [slug],
    )
    const pkg = rows[0]
    if (!pkg) {
      return res.status(404).json({ success: false, message: 'Package not found.' })
    }

    res.json({ success: true, data: mapPublicPackage(pkg) })
  } catch (error) {
    next(error)
  }
}

// ---------------------------------------------------------------------------
// Admin — sees everything, including expired/inactive packages.
// ---------------------------------------------------------------------------

export async function listAdminPackages(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM packages ORDER BY is_featured DESC, sort_order ASC, created_at DESC',
    )
    res.json({ success: true, data: rows.map(mapAdminPackage) })
  } catch (error) {
    next(error)
  }
}

export async function getAdminPackage(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Package not found.' })

    const [rows] = await pool.query('SELECT * FROM packages WHERE id = ? LIMIT 1', [id])
    if (!rows[0]) return res.status(404).json({ success: false, message: 'Package not found.' })

    res.json({ success: true, data: mapAdminPackage(rows[0]) })
  } catch (error) {
    next(error)
  }
}

export async function createPackage(req, res, next) {
  try {
    const { errors, data } = validatePackageInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    if (data.imagePublicId && !isManagedCloudinaryPublicId(data.imagePublicId)) {
      return res.status(400).json({ success: false, message: 'Image reference is invalid.' })
    }

    const baseSlug = data.slug || slugify(data.name)
    if (!baseSlug) {
      return res.status(400).json({
        success: false,
        message: 'Unable to generate a slug from the package name — please provide one.',
      })
    }
    const uniqueSlug = await generateUniqueSlug(baseSlug)

    const [result] = await pool.query(
      `INSERT INTO packages
        (name, slug, short_description, description, image_url, image_public_id, price, price_label, valid_from, valid_until, is_featured, is_active, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.name,
        uniqueSlug,
        data.shortDescription,
        data.description,
        data.imageUrl,
        data.imagePublicId,
        data.price,
        data.priceLabel,
        data.validFrom,
        data.validUntil,
        data.isFeatured ? 1 : 0,
        data.isActive ? 1 : 0,
        data.sortOrder,
      ],
    )

    const [rows] = await pool.query('SELECT * FROM packages WHERE id = ? LIMIT 1', [result.insertId])

    res.status(201).json({
      success: true,
      message: 'Package created successfully.',
      data: mapAdminPackage(rows[0]),
    })
  } catch (error) {
    next(error)
  }
}

export async function updatePackage(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Package not found.' })

    const [existingRows] = await pool.query('SELECT * FROM packages WHERE id = ? LIMIT 1', [id])
    const existing = existingRows[0]
    if (!existing) return res.status(404).json({ success: false, message: 'Package not found.' })

    const { errors, data } = validatePackageInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    if (data.imagePublicId && !isManagedCloudinaryPublicId(data.imagePublicId)) {
      return res.status(400).json({ success: false, message: 'Image reference is invalid.' })
    }

    let finalSlug = existing.slug
    const requestedSlug = data.slug || (data.name !== existing.name ? slugify(data.name) : null)
    if (requestedSlug && requestedSlug !== existing.slug) {
      finalSlug = await generateUniqueSlug(requestedSlug, id)
    }

    await pool.query(
      `UPDATE packages SET
        name = ?, slug = ?, short_description = ?, description = ?, image_url = ?, image_public_id = ?,
        price = ?, price_label = ?, valid_from = ?, valid_until = ?, is_featured = ?, is_active = ?, sort_order = ?
       WHERE id = ?`,
      [
        data.name,
        finalSlug,
        data.shortDescription,
        data.description,
        data.imageUrl,
        data.imagePublicId,
        data.price,
        data.priceLabel,
        data.validFrom,
        data.validUntil,
        data.isFeatured ? 1 : 0,
        data.isActive ? 1 : 0,
        data.sortOrder,
        id,
      ],
    )

    const [rows] = await pool.query('SELECT * FROM packages WHERE id = ? LIMIT 1', [id])
    if (existing.image_public_id && existing.image_public_id !== data.imagePublicId) {
      await deleteCloudinaryImage(existing.image_public_id)
    }
    res.json({ success: true, message: 'Package updated successfully.', data: mapAdminPackage(rows[0]) })
  } catch (error) {
    next(error)
  }
}

export async function updatePackageStatus(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Package not found.' })

    if (typeof req.body.isActive !== 'boolean') {
      return res.status(400).json({ success: false, message: 'isActive must be true or false.' })
    }

    const [result] = await pool.query('UPDATE packages SET is_active = ? WHERE id = ?', [
      req.body.isActive ? 1 : 0,
      id,
    ])
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Package not found.' })
    }

    const [rows] = await pool.query('SELECT * FROM packages WHERE id = ? LIMIT 1', [id])
    res.json({ success: true, message: 'Package status updated.', data: mapAdminPackage(rows[0]) })
  } catch (error) {
    next(error)
  }
}

export async function deletePackage(req, res, next) {
  try {
    const id = parseId(req.params.id)
    if (!id) return res.status(404).json({ success: false, message: 'Package not found.' })

    const [existingRows] = await pool.query(
      'SELECT image_public_id FROM packages WHERE id = ? LIMIT 1',
      [id],
    )
    const existing = existingRows[0]
    if (!existing) return res.status(404).json({ success: false, message: 'Package not found.' })

    const [result] = await pool.query('DELETE FROM packages WHERE id = ?', [id])
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Package not found.' })
    }

    await deleteCloudinaryImage(existing.image_public_id)

    res.json({ success: true, message: 'Package deleted successfully.' })
  } catch (error) {
    next(error)
  }
}
