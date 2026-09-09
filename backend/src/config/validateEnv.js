import { isCloudinaryConfigured } from './cloudinary.js'
import { isEmailConfigured } from './mailer.js'
import { isGooglePlacesConfigured } from './googlePlaces.js'

const REQUIRED_VARS = ['DB_HOST', 'DB_USER', 'DB_NAME', 'JWT_SECRET', 'FRONTEND_URL']

// Values that show up verbatim in .env.example, older tutorials, or as an
// obvious placeholder — never acceptable as a real production JWT secret.
// Compared case-insensitively; never logs the actual configured value.
const WEAK_JWT_SECRETS = new Set([
  'secret',
  'change_me',
  'changeme',
  'change_this',
  'change_this_secret',
  'replace_with_a_long_random_secret',
  'jwt_secret',
  'your_jwt_secret',
  'password',
  '123456',
  'test',
  'testsecret',
  'diamondhillresort',
])

const MIN_JWT_SECRET_LENGTH = 32

function isWeakJwtSecret(secret) {
  if (!secret) return true
  if (secret.length < MIN_JWT_SECRET_LENGTH) return true
  return WEAK_JWT_SECRETS.has(secret.trim().toLowerCase())
}

// Called once at startup (see server.js), before the app starts accepting
// connections. Fails fast with a clear, actionable message for anything
// that would otherwise surface later as a confusing runtime error — but
// never for the optional third-party integrations, which are designed to
// degrade gracefully (see isCloudinaryConfigured / isEmailConfigured /
// isGooglePlacesConfigured) and are only reported here, never enforced.
export function validateEnv() {
  const missing = REQUIRED_VARS.filter((name) => !process.env[name] || !process.env[name].trim())

  if (missing.length > 0) {
    console.error(
      `✘ Missing required environment variable(s): ${missing.join(', ')}. ` +
        'Copy backend/.env.example to backend/.env and fill these in before starting the server.',
    )
    process.exit(1)
  }

  const isProduction = process.env.NODE_ENV === 'production'
  if (isWeakJwtSecret(process.env.JWT_SECRET)) {
    const message =
      'JWT_SECRET is missing, too short, or a known placeholder value. ' +
      `Use a long, random, unique value (at least ${MIN_JWT_SECRET_LENGTH} characters) in production.`
    if (isProduction) {
      console.error(`✘ ${message}`)
      process.exit(1)
    } else {
      console.warn(`⚠ ${message} (continuing — NODE_ENV is not "production")`)
    }
  }

  const port = Number(process.env.PORT)
  if (process.env.PORT && (!Number.isInteger(port) || port <= 0)) {
    console.error(`✘ PORT must be a positive integer if set. Received: "${process.env.PORT}"`)
    process.exit(1)
  }

  // Informational only — these integrations are optional by design and the
  // server must keep running without them (see each config module's own
  // isXConfigured() guard used throughout the controllers/services).
  console.log(
    `ℹ Optional integrations — Cloudinary: ${isCloudinaryConfigured() ? 'configured' : 'not configured'}, ` +
      `Email/SMTP: ${isEmailConfigured() ? 'configured' : 'not configured'}, ` +
      `Google Places: ${isGooglePlacesConfigured() ? 'configured' : 'not configured'}.`,
  )
}
