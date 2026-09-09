import mysql from 'mysql2/promise'

// Some managed MySQL providers (PlanetScale, Aiven, many others) require TLS
// and reject plain connections outright. DB_SSL=true enables it with the
// driver's default certificate verification — never a blanket "accept any
// certificate" override, which would defeat the point of TLS.
const sslConfig = process.env.DB_SSL === 'true' ? { rejectUnauthorized: true } : undefined

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_CONNECTION_LIMIT) || 10,
  queueLimit: 0,
  dateStrings: true,
  ssl: sslConfig,
})

// Confirms the pool can actually reach MySQL — called once at startup so a bad
// connection fails fast with a clear message instead of surfacing on the first request.
export async function verifyDatabaseConnection() {
  const connection = await pool.getConnection()
  try {
    await connection.ping()
  } finally {
    connection.release()
  }
}

export default pool
