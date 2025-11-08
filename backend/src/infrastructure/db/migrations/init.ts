// backend/src/infrastructure/db/migrations/init.ts

import { Pool } from 'pg';

/**
 * Database Migration Script
 * Creates all necessary tables for FuelEU Maritime compliance
 */
export async function runMigrations(pool: Pool): Promise<void> {
  console.log('Running migrations...');

  // Routes table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS routes (
      id SERIAL PRIMARY KEY,
      route_id VARCHAR(50) UNIQUE NOT NULL,
      vessel_type VARCHAR(50) NOT NULL,
      fuel_type VARCHAR(50) NOT NULL,
      year INTEGER NOT NULL,
      ghg_intensity DECIMAL(10, 4) NOT NULL,
      fuel_consumption DECIMAL(10, 2) NOT NULL,
      distance DECIMAL(10, 2) NOT NULL,
      total_emissions DECIMAL(10, 2) NOT NULL,
      is_baseline BOOLEAN DEFAULT false,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Ship compliance table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS ship_compliance (
      id SERIAL PRIMARY KEY,
      ship_id VARCHAR(50) NOT NULL,
      year INTEGER NOT NULL,
      cb_gco2eq DECIMAL(15, 2) NOT NULL,
      actual_intensity DECIMAL(10, 4) NOT NULL,
      target_intensity DECIMAL(10, 4) NOT NULL,
      energy_in_scope DECIMAL(15, 2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(ship_id, year)
    );
  `);

  // Bank entries table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS bank_entries (
      id SERIAL PRIMARY KEY,
      ship_id VARCHAR(50) NOT NULL,
      year INTEGER NOT NULL,
      amount_gco2eq DECIMAL(15, 2) NOT NULL,
      applied DECIMAL(15, 2) DEFAULT 0,
      remaining DECIMAL(15, 2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Pools table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS pools (
      id SERIAL PRIMARY KEY,
      year INTEGER NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Pool members table
  await pool.query(`
    CREATE TABLE IF NOT EXISTS pool_members (
      id SERIAL PRIMARY KEY,
      pool_id INTEGER REFERENCES pools(id) ON DELETE CASCADE,
      ship_id VARCHAR(50) NOT NULL,
      cb_before DECIMAL(15, 2) NOT NULL,
      cb_after DECIMAL(15, 2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Create indices
  await pool.query('CREATE INDEX IF NOT EXISTS idx_routes_year ON routes(year);');
  await pool.query('CREATE INDEX IF NOT EXISTS idx_routes_baseline ON routes(is_baseline);');
  await pool.query('CREATE INDEX IF NOT EXISTS idx_compliance_ship_year ON ship_compliance(ship_id, year);');
  await pool.query('CREATE INDEX IF NOT EXISTS idx_bank_ship ON bank_entries(ship_id);');

  console.log('Migrations completed successfully');
}