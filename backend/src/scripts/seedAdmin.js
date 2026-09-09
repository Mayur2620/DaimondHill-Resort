import 'dotenv/config'
import bcrypt from 'bcryptjs'
import pool from '../config/db.js'

const SALT_ROUNDS = 12
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// Creates the first admin account from ADMIN_SEED_* env vars. Safe to run
// repeatedly — if an admin with that email already exists, it does nothing.
// The plain-text password is never logged, only its bcrypt hash is stored.
async function seedAdmin() {
  const name = process.env.ADMIN_SEED_NAME?.trim()
  const email = process.env.ADMIN_SEED_EMAIL?.trim().toLowerCase()
  const password = process.env.ADMIN_SEED_PASSWORD

  if (!name || !email || !password) {
    console.error(
      '✘ ADMIN_SEED_NAME, ADMIN_SEED_EMAIL, and ADMIN_SEED_PASSWORD must all be set in backend/.env',
    )
    process.exitCode = 1
    return
  }

  if (!EMAIL_PATTERN.test(email)) {
    console.error('✘ ADMIN_SEED_EMAIL is not a valid email address.')
    process.exitCode = 1
    return
  }

  if (password.length < 8) {
    console.error('✘ ADMIN_SEED_PASSWORD must be at least 8 characters long.')
    process.exitCode = 1
    return
  }

  try {
    const [existing] = await pool.query('SELECT id FROM admin_users WHERE email = ? LIMIT 1', [
      email,
    ])

    if (existing.length > 0) {
      console.log(`ℹ An admin with email "${email}" already exists — no changes made.`)
      return
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS)

    await pool.query(
      'INSERT INTO admin_users (name, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, ?)',
      [name, email, passwordHash, 'admin', 1],
    )

    console.log(`✔ Admin account created for "${email}".`)
  } catch (error) {
    console.error('✘ Failed to seed admin account:', error.message)
    process.exitCode = 1
  }
}

await seedAdmin()
await pool.end()
