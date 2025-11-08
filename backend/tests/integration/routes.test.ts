// ==========================================
// backend/tests/integration/routes.test.ts
// ==========================================

import request from 'supertest';
import { Pool } from 'pg';
import { createDbPool } from '../../src/infrastructure/db/connection';
import { runMigrations } from '../../src/infrastructure/db/migrations/init';
import { runSeeds } from '../../src/infrastructure/db/seeds/init';
import express from 'express';
import { setupRoutes } from '../../src/infrastructure/server/routes';

/**
 * Integration Tests for API Endpoints
 * Tests full request/response cycle with database
 */
describe('Routes API Integration Tests', () => {
  let app: express.Application;
  let pool: Pool;

  beforeAll(async () => {
    // Setup test database
    pool = createDbPool();
    await runMigrations(pool);
    await runSeeds(pool);

    // Setup Express app
    app = express();
    app.use(express.json());
    setupRoutes(app, pool);
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('GET /routes', () => {
    it('should return all routes', async () => {
      const response = await request(app).get('/routes');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data).toBeInstanceOf(Array);
      expect(response.body.data.length).toBeGreaterThan(0);
    });

    it('should filter routes by vessel type', async () => {
      const response = await request(app).get('/routes?vesselType=CONTAINER');

      expect(response.status).toBe(200);
      expect(response.body.data).toBeInstanceOf(Array);
      response.body.data.forEach((route: any) => {
        expect(route.vesselType).toBe('CONTAINER');
      });
    });
  });

  describe('POST /routes/:routeId/baseline', () => {
    it('should set route as baseline', async () => {
      const response = await request(app).post('/routes/ROUTE-002/baseline');

      expect(response.status).toBe(200);
      expect(response.body.success).toBe(true);
      expect(response.body.data.isBaseline).toBe(true);
    });

    it('should return error for non-existent route', async () => {
      const response = await request(app).post('/routes/INVALID/baseline');

      expect(response.status).toBe(400);
      expect(response.body.success).toBe(false);
    });
  });

  describe('GET /routes/comparison', () => {
    it('should return comparisons against baseline', async () => {
      const response = await request(app).get('/routes/comparison');

      expect(response.status).toBe(200);
      expect(response.body.data).toBeInstanceOf(Array);
      
      response.body.data.forEach((comp: any) => {
        expect(comp).toHaveProperty('baseline');
        expect(comp).toHaveProperty('comparison');
        expect(comp).toHaveProperty('percentDiff');
        expect(comp).toHaveProperty('compliant');
      });
    });
  });
});