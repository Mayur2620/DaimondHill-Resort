import 'dotenv/config'
import app from './app.js'
import { validateEnv } from './config/validateEnv.js'
import { verifyMailer } from './config/mailer.js'
import { verifyDatabaseConnection } from './config/db.js'

validateEnv()

const PORT = process.env.PORT || 4000

async function start() {
  try {
    await verifyDatabaseConnection()
    console.log('✔ Database connection established successfully.')
  } catch (error) {
    console.error('✘ Failed to connect to the database:', error.message)
    process.exit(1)
  }

  // Never blocks startup — a booking-request site is more useful running
  // without email than not running at all. verifyMailer() only logs.
  await verifyMailer()

  app.listen(PORT, () => {
    console.log(`✔ Diamond Hill Resort API listening on http://localhost:${PORT}`)
  })
}

start()
