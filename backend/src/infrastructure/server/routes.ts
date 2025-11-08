
// backend/src/infrastructure/server/routes.ts

import { Express } from 'express';
import { Pool } from 'pg';

// Repositories
import { RouteRepositoryImpl } from '../../adapters/outbound/postgres/RouteRepositoryImpl';
import { ComplianceRepositoryImpl } from '../../adapters/outbound/postgres/ComplianceRepositoryImpl';
import { PoolRepositoryImpl } from '../../adapters/outbound/postgres/PoolRepositoryImpl';

// Use Cases
import { GetRoutesUseCase } from '../../core/application/usecases/GetRoutesUseCase';
import { SetBaselineUseCase } from '../../core/application/usecases/SetBaselineUseCase';
import { CompareRoutesUseCase } from '../../core/application/usecases/CompareRoutesUseCase';
import { CalculateCBUseCase } from '../../core/application/usecases/CalculateCBUseCase';
import { BankSurplusUseCase } from '../../core/application/usecases/BankSurplusUseCase';
import { ApplyBankedUseCase } from '../../core/application/usecases/ApplyBankedUseCase';
import { CreatePoolUseCase } from '../../core/application/usecases/CreatePoolUseCase';

// Controllers
import { RouteController } from '../../adapters/inbound/http/controllers/RouteController';
import { ComplianceController } from '../../adapters/inbound/http/controllers/ComplianceController';
import { BankingController } from '../../adapters/inbound/http/controllers/BankingController';
import { PoolController } from '../../adapters/inbound/http/controllers/PoolController';

/**
 * Setup API Routes
 * Dependency injection - wire up all components
 */
export function setupRoutes(app: Express, pool: Pool): void {
  // Initialize repositories
  const routeRepo = new RouteRepositoryImpl(pool);
  const complianceRepo = new ComplianceRepositoryImpl(pool);
  const poolRepo = new PoolRepositoryImpl(pool);

  // Initialize use cases
  const getRoutesUseCase = new GetRoutesUseCase(routeRepo);
  const setBaselineUseCase = new SetBaselineUseCase(routeRepo);
  const compareRoutesUseCase = new CompareRoutesUseCase(routeRepo);
  const calculateCBUseCase = new CalculateCBUseCase(complianceRepo, routeRepo);
  const bankSurplusUseCase = new BankSurplusUseCase(complianceRepo);
  const applyBankedUseCase = new ApplyBankedUseCase(complianceRepo);
  const createPoolUseCase = new CreatePoolUseCase(poolRepo, complianceRepo);

  // Initialize controllers
  const routeController = new RouteController(
    getRoutesUseCase,
    setBaselineUseCase,
    compareRoutesUseCase
  );
  const complianceController = new ComplianceController(calculateCBUseCase);
  const bankingController = new BankingController(
    bankSurplusUseCase,
    applyBankedUseCase,
    complianceRepo
  );
  const poolController = new PoolController(createPoolUseCase);

  // === ROUTE ENDPOINTS ===
  app.get('/routes', routeController.getRoutes);
  app.post('/routes/:routeId/baseline', routeController.setBaseline);
  app.get('/routes/comparison', routeController.getComparison);

  // === COMPLIANCE ENDPOINTS ===
  app.get('/compliance/cb', complianceController.getCB);
  app.get('/compliance/adjusted-cb', complianceController.getAdjustedCB);

  // === BANKING ENDPOINTS ===
  app.get('/banking/records', bankingController.getRecords);
  app.post('/banking/bank', bankingController.bankSurplus);
  app.post('/banking/apply', bankingController.applyBanked);

  // === POOLING ENDPOINTS ===
  app.post('/pools', poolController.createPool);

  console.log('✅ Routes configured successfully');
}
