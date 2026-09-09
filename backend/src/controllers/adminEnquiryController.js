import pool from '../config/db.js'

const ALLOWED_STATUSES = ['new', 'contacted', 'confirmed', 'closed']
const DEFAULT_LIMIT = 20
const MAX_LIMIT = 100

function mapEnquiryRow(row) {
  return {
    id: row.id,
    name: row.name,
    mobile: row.mobile,
    email: row.email,
    checkIn: row.check_in,
    checkOut: row.check_out,
    guests: row.guests,
    interestedIn: row.interested_in,
    message: row.message,
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

function parseEnquiryId(rawId) {
  const id = Number.parseInt(rawId, 10)
  return Number.isInteger(id) && id > 0 ? id : null
}

export async function listEnquiries(req, res, next) {
  try {
    let page = Number.parseInt(req.query.page, 10)
    if (!Number.isInteger(page) || page < 1) page = 1

    let limit = Number.parseInt(req.query.limit, 10)
    if (!Number.isInteger(limit) || limit < 1) limit = DEFAULT_LIMIT
    if (limit > MAX_LIMIT) limit = MAX_LIMIT

    const where = []
    const params = []

    const status = typeof req.query.status === 'string' ? req.query.status.trim() : ''
    if (status) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Status must be one of: new, contacted, confirmed, closed.',
        })
      }
      where.push('status = ?')
      params.push(status)
    }

    const search = typeof req.query.search === 'string' ? req.query.search.trim() : ''
    if (search) {
      // Escape LIKE wildcards in the user's search text so a literal "%" or "_"
      // behaves as a literal character rather than a wildcard.
      const likeTerm = `%${search.replace(/[%_\\]/g, (match) => `\\${match}`)}%`
      where.push('(name LIKE ? OR mobile LIKE ? OR email LIKE ?)')
      params.push(likeTerm, likeTerm, likeTerm)
    }

    const whereClause = where.length > 0 ? `WHERE ${where.join(' AND ')}` : ''
    const offset = (page - 1) * limit

    const [countRows] = await pool.query(
      `SELECT COUNT(*) AS total FROM enquiries ${whereClause}`,
      params,
    )
    const total = Number(countRows[0].total)

    const [rows] = await pool.query(
      `SELECT * FROM enquiries ${whereClause} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [...params, limit, offset],
    )

    return res.json({
      success: true,
      data: rows.map(mapEnquiryRow),
      pagination: {
        page,
        limit,
        total,
        totalPages: total > 0 ? Math.ceil(total / limit) : 0,
      },
    })
  } catch (error) {
    next(error)
  }
}

export async function getEnquiryById(req, res, next) {
  try {
    const id = parseEnquiryId(req.params.id)
    if (!id) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' })
    }

    const [rows] = await pool.query('SELECT * FROM enquiries WHERE id = ? LIMIT 1', [id])
    const enquiry = rows[0]

    if (!enquiry) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' })
    }

    return res.json({ success: true, data: mapEnquiryRow(enquiry) })
  } catch (error) {
    next(error)
  }
}

export async function updateEnquiryStatus(req, res, next) {
  try {
    const id = parseEnquiryId(req.params.id)
    if (!id) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' })
    }

    const status = typeof req.body.status === 'string' ? req.body.status.trim() : ''
    if (!ALLOWED_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be one of: new, contacted, confirmed, closed.',
      })
    }

    const [result] = await pool.query('UPDATE enquiries SET status = ? WHERE id = ?', [
      status,
      id,
    ])

    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Enquiry not found.' })
    }

    const [rows] = await pool.query('SELECT * FROM enquiries WHERE id = ? LIMIT 1', [id])

    return res.json({
      success: true,
      message: 'Enquiry status updated.',
      data: mapEnquiryRow(rows[0]),
    })
  } catch (error) {
    next(error)
  }
}
