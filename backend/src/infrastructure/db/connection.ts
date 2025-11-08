// backend/src/infrastructure/db/connection.ts

import { Pool } from 'pg';
import * as dotenv from 'dotenv';

dotenv.config();

/**
 * PostgreSQL Connection Pool
 * Configured via environment variables
 */
export function createDbPool(): Pool {
  return new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432'),
    database: process.env.DB_NAME || 'fueleu_maritime',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'postgres',
    max: 20,
    idleTimeoutMillis: 30000,
    connectionTimeoutMillis: 2000,
  });
}

export async function testConnection(pool: Pool): Promise<void> {
  try {
    const result = await pool.query('SELECT NOW()');
    console.log('✅ Database connected successfully at', result.rows[0].now);
  } catch (error) {
    console.error('❌ Database connection failed:', error);
    throw error;
  }
}