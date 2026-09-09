import jwt from 'jsonwebtoken'

// JWT payload intentionally carries only what's needed to identify the admin —
// never the password hash or other sensitive fields.
export function generateAdminToken(admin) {
  return jwt.sign({ adminId: admin.id, role: admin.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '8h',
  })
}
