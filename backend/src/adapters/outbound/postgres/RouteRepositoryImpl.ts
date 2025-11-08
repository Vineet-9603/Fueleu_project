// backend/src/adapters/outbound/postgres/RouteRepositoryImpl.ts

import { Pool } from 'pg';
import { RouteRepository, RouteFilters } from '../../../core/ports/outbound/RouteRepository';
import { Route } from '../../../core/domain/entities/Route';

/**
 * PostgreSQL Implementation of Route Repository
 * Adapter that implements the outbound port
 */
export class RouteRepositoryImpl implements RouteRepository {
  constructor(private db: Pool) {}

  async findAll(filters?: RouteFilters): Promise<Route[]> {
    let query = 'SELECT * FROM routes WHERE 1=1';
    const params: any[] = [];
    let paramCount = 1;

    if (filters?.vesselType) {
      query += ` AND vessel_type = $${paramCount++}`;
      params.push(filters.vesselType);
    }
    if (filters?.fuelType) {
      query += ` AND fuel_type = $${paramCount++}`;
      params.push(filters.fuelType);
    }
    if (filters?.year) {
      query += ` AND year = $${paramCount++}`;
      params.push(filters.year);
    }

    query += ' ORDER BY id ASC';

    const result = await this.db.query(query, params);
    return result.rows.map(this.mapToEntity);
  }

  async findById(id: number): Promise<Route | null> {
    const result = await this.db.query('SELECT * FROM routes WHERE id = $1', [id]);
    return result.rows[0] ? this.mapToEntity(result.rows[0]) : null;
  }

  async findByRouteId(routeId: string): Promise<Route | null> {
    const result = await this.db.query('SELECT * FROM routes WHERE route_id = $1', [routeId]);
    return result.rows[0] ? this.mapToEntity(result.rows[0]) : null;
  }

  async findBaseline(): Promise<Route | null> {
    const result = await this.db.query('SELECT * FROM routes WHERE is_baseline = true LIMIT 1');
    return result.rows[0] ? this.mapToEntity(result.rows[0]) : null;
  }

  async setBaseline(routeId: string): Promise<Route> {
    // Start transaction
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');

      // Clear existing baseline
      await client.query('UPDATE routes SET is_baseline = false WHERE is_baseline = true');

      // Set new baseline
      const result = await client.query(
        'UPDATE routes SET is_baseline = true WHERE route_id = $1 RETURNING *',
        [routeId]
      );

      await client.query('COMMIT');
      return this.mapToEntity(result.rows[0]);
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async create(route: Omit<Route, 'id' | 'createdAt' | 'updatedAt'>): Promise<Route> {
    const result = await this.db.query(
      `INSERT INTO routes (
        route_id, vessel_type, fuel_type, year, ghg_intensity,
        fuel_consumption, distance, total_emissions, is_baseline
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *`,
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
    return this.mapToEntity(result.rows[0]);
  }

  private mapToEntity(row: any): Route {
    return {
      id: row.id,
      routeId: row.route_id,
      vesselType: row.vessel_type,
      fuelType: row.fuel_type,
      year: row.year,
      ghgIntensity: parseFloat(row.ghg_intensity),
      fuelConsumption: parseFloat(row.fuel_consumption),
      distance: parseFloat(row.distance),
      totalEmissions: parseFloat(row.total_emissions),
      isBaseline: row.is_baseline,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}
