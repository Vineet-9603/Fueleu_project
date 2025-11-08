// backend/src/infrastructure/db/seeds/init.ts

import { Pool } from 'pg';

/**
 * Database Seed Script
 * Populates initial data for testing
 */
export async function runSeeds(pool: Pool): Promise<void> {
  console.log('Running seeds...');

  // Check if data already exists
  const check = await pool.query('SELECT COUNT(*) FROM routes');
  if (parseInt(check.rows[0].count) > 0) {
    console.log('Data already seeded, skipping...');
    return;
  }

  // Seed 5 sample routes
  const routes = [
    {
      routeId: 'ROUTE-001',
      vesselType: 'CONTAINER',
      fuelType: 'VLSFO',
      year: 2025,
      ghgIntensity: 91.16, // Baseline intensity
      fuelConsumption: 1000,
      distance: 5000,
      totalEmissions: 3200,
      isBaseline: true,
    },
    {
      routeId: 'ROUTE-002',
      vesselType: 'CONTAINER',
      fuelType: 'MGO',
      year: 2025,
      ghgIntensity: 88.50, // Better than target (compliant)
      fuelConsumption: 950,
      distance: 5000,
      totalEmissions: 2950,
      isBaseline: false,
    },
    {
      routeId: 'ROUTE-003',
      vesselType: 'TANKER',
      fuelType: 'HFO',
      year: 2025,
      ghgIntensity: 95.20, // Worse than baseline (non-compliant)
      fuelConsumption: 1200,
      distance: 6000,
      totalEmissions: 3800,
      isBaseline: false,
    },
    {
      routeId: 'ROUTE-004',
      vesselType: 'BULK_CARRIER',
      fuelType: 'LNG',
      year: 2025,
      ghgIntensity: 74.30, // Much better (compliant with surplus)
      fuelConsumption: 800,
      distance: 4500,
      totalEmissions: 2100,
      isBaseline: false,
    },
    {
      routeId: 'ROUTE-005',
      vesselType: 'RO_RO',
      fuelType: 'METHANOL',
      year: 2025,
      ghgIntensity: 85.00, // Compliant
      fuelConsumption: 900,
      distance: 5200,
      totalEmissions: 2700,
      isBaseline: false,
    },
  ];

  for (const route of routes) {
    await pool.query(
      `INSERT INTO routes (
        route_id, vessel_type, fuel_type, year, ghg_intensity,
        fuel_consumption, distance, total_emissions, is_baseline
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        route.routeId,
        route.vesselType,
        route.fuelType,
        route.year,
        route.ghgIntensity,
        route.fuelConsumption,
        route.distance,
        route.totalEmissions,
        route.isBaseline,
      ]
    );
  }

  console.log(`Seeded ${routes.length} routes successfully`);
}