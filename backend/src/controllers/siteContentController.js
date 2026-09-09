import pool from '../config/db.js'
import { CAMEL_TO_FIELD, KEY_TO_FIELD } from '../utils/siteContentKeys.js'
import { fetchSiteContentMap as fetchContentMap } from '../utils/siteContentStore.js'

// ---------------------------------------------------------------------------
// Public
// ---------------------------------------------------------------------------

export async function getPublicSiteContent(req, res, next) {
  try {
    const data = await fetchContentMap()
    res.json({ success: true, data })
  } catch (error) {
    next(error)
  }
}

export async function getPublicSiteContentByKey(req, res, next) {
  try {
    const rawKey = typeof req.params.key === 'string' ? req.params.key.trim() : ''
    const field = CAMEL_TO_FIELD.get(rawKey) || KEY_TO_FIELD.get(rawKey)
    if (!field) {
      return res.status(404).json({ success: false, message: 'Unknown content key.' })
    }

    const [rows] = await pool.query(
      'SELECT content_value FROM site_content WHERE content_key = ? LIMIT 1',
      [field.key],
    )
    res.json({
      success: true,
      data: { key: field.camelKey, value: rows[0]?.content_value ?? '' },
    })
  } catch (error) {
    next(error)
  }
}

// ---------------------------------------------------------------------------
// Admin
// ---------------------------------------------------------------------------

export async function getAdminSiteContent(req, res, next) {
  try {
    const data = await fetchContentMap()
    res.json({ success: true, data })
  } catch (error) {
    next(error)
  }
}

export async function updateAdminSiteContent(req, res, next) {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {}
    const updates = []

    for (const [camelKey, rawValue] of Object.entries(body)) {
      const field = CAMEL_TO_FIELD.get(camelKey)
      // Silently ignore anything outside the whitelist — the CMS can never be
      // used to write a key it doesn't already know about.
      if (!field) continue

      const value = typeof rawValue === 'string' ? rawValue.trim() : ''
      if (value.length > field.maxLength) {
        return res.status(400).json({
          success: false,
          message: `${field.camelKey} must be under ${field.maxLength} characters.`,
        })
      }
      if (field.type === 'image' && value && !URL_PATTERN.test(value)) {
        return res.status(400).json({ success: false, message: `${field.camelKey} must be a valid URL.` })
      }

      updates.push({ key: field.key, value, type: field.type })
    }

    if (updates.length === 0) {
      return res.status(400).json({ success: false, message: 'No valid content fields were provided.' })
    }

    const connection = await pool.getConnection()
    try {
      await connection.beginTransaction()
      for (const update of updates) {
        await connection.query(
          `INSERT INTO site_content (content_key, content_value, content_type)
           VALUES (?, ?, ?)
           ON DUPLICATE KEY UPDATE content_value = VALUES(content_value), content_type = VALUES(content_type)`,
          [update.key, update.value, update.type],
        )
      }
      await connection.commit()
    } catch (error) {
      await connection.rollback()
      throw error
    } finally {
      connection.release()
    }

    const data = await fetchContentMap()
    res.json({ success: true, message: 'Website content updated successfully.', data })
  } catch (error) {
    next(error)
  }
}
