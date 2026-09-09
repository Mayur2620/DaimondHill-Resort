import 'dotenv/config'
import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import mysql from 'mysql2/promise'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const MIGRATIONS_DIR = path.join(__dirname, '../../database/migrations')

// Every migration file under database/migrations/ is already written to be
// safe to re-run (guarded ALTERs via information_schema checks, CREATE TABLE
// IF NOT EXISTS — see e.g. 007_pricing_and_packages.sql) and never destroys
// existing data. This script just applies them in filename order against
// whatever database the environment points at, tracking what it has already
// applied in `schema_migrations` so a repeat run is fast and explicit about
// what's new, rather than re-running everything every time.
async function migrate() {
  const required = ['DB_HOST', 'DB_USER', 'DB_NAME']
  const missing = required.filter((name) => !process.env[name])
  if (missing.length > 0) {
    console.error(`✘ Missing required environment variable(s): ${missing.join(', ')}`)
    process.exitCode = 1
    return
  }

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    multipleStatements: true,
  })

  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        filename VARCHAR(255) NOT NULL PRIMARY KEY,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci
    `)

    const [appliedRows] = await connection.query('SELECT filename FROM schema_migrations')
    const applied = new Set(appliedRows.map((row) => row.filename))

    const entries = await readdir(MIGRATIONS_DIR)
    const files = entries.filter((name) => name.endsWith('.sql')).sort()

    if (files.length === 0) {
      console.log(`ℹ No migration files found in ${MIGRATIONS_DIR}`)
      return
    }

    let appliedCount = 0
    for (const file of files) {
      if (applied.has(file)) {
        console.log(`↷ Skipping ${file} (already applied)`)
        continue
      }

      const sql = await readFile(path.join(MIGRATIONS_DIR, file), 'utf8')
      console.log(`→ Applying ${file}...`)
      await connection.query(sql)
      await connection.query('INSERT INTO schema_migrations (filename) VALUES (?)', [file])
      console.log(`✔ Applied ${file}`)
      appliedCount += 1
    }

    if (appliedCount === 0) {
      console.log('✔ Database is already up to date — no new migrations to apply.')
    } else {
      console.log(`✔ Applied ${appliedCount} migration(s) successfully.`)
    }
  } catch (error) {
    console.error('✘ Migration failed:', error.message)
    console.error(
      '  The database may be partially migrated. Review the error above, back up the ' +
        'database if you have not already, and re-run `npm run migrate` after fixing the issue — ' +
        'every migration file is safe to re-run.',
    )
    process.exitCode = 1
  } finally {
    await connection.end()
  }
}

await migrate()
