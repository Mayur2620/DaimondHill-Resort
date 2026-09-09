import jwt from 'jsonwebtoken'
import pool from '../config/db.js'

const SESSION_ERROR = 'Invalid or expired session. Please log in again.'

// Protects admin routes: verifies the Bearer JWT, then re-checks the admin
// still exists and is active (so a deleted/deactivated admin loses access
// immediately, even with an otherwise-valid, unexpired token).
export async function requireAdminAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || ''
    const [scheme, token] = authHeader.split(' ')

    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ success: false, message: 'Authentication required.' })
    }

    let payload
    try {
      payload = jwt.verify(token, process.env.JWT_SECRET)
    } catch {
      return res.status(401).json({ success: false, message: SESSION_ERROR })
    }

    const [rows] = await pool.query(
      'SELECT id, name, email, role, is_active FROM admin_users WHERE id = ? LIMIT 1',
      [payload.adminId],
    )
    const admin = rows[0]

    if (!admin || !admin.is_active) {
      return res.status(401).json({ success: false, message: SESSION_ERROR })
    }

    req.admin = {
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    }

    next()
  } catch (error) {
    next(error)
  }
}
