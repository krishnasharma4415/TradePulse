export const databaseConfig = {
  url: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? {
    rejectUnauthorized: false
  } : undefined,
  connectionLimit: parseInt(process.env.DB_CONNECTION_LIMIT || '10'),
  pool: {
    min: 2,
    max: 10
  }
}