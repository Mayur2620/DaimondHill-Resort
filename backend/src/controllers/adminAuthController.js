import bcrypt from 'bcryptjs'
import pool from '../config/db.js'
import { validateLoginInput } from '../utils/authValidators.js'
import { generateAdminToken } from '../utils/generateToken.js'

// Same message for "no such account", "wrong password", and "inactive account" —
// distinguishing them would let an attacker enumerate valid admin emails.
const INVALID_CREDENTIALS_MESSAGE = 'Invalid email or password.'

export async function login(req, res, next) {
  try {
    const { errors, data } = validateLoginInput(req.body)
    if (errors.length > 0) {
      return res.status(400).json({ success: false, message: errors[0] })
    }

    const [rows] = await pool.query(
      'SELECT id, name, email, password_hash, role, is_active FROM admin_users WHERE email = ? LIMIT 1',
      [data.email],
    )
    const admin = rows[0]

    if (!admin || !admin.is_active) {
      return res.status(401).json({ success: false, message: INVALID_CREDENTIALS_MESSAGE })
    }

    const passwordMatches = await bcrypt.compare(data.password, admin.password_hash)
    if (!passwordMatches) {
      return res.status(401).json({ success: false, message: INVALID_CREDENTIALS_MESSAGE })
    }

    const token = generateAdminToken(admin)

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        token,
        admin: {
          id: admin.id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
        },
      },
    })
  } catch (error) {
    next(error)
  }
}

export async function getCurrentAdmin(req, res) {
  // req.admin is set by the requireAdminAuth middleware and already excludes password_hash.
  return res.json({ success: true, data: req.admin })
}
