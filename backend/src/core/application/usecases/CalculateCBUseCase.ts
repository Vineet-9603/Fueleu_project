// backend/src/core/application/usecases/CalculateCBUseCase.ts

import { ComplianceRepository } from '../../ports/outbound/ComplianceRepository';
import { RouteRepository } from '../../ports/outbound/RouteRepository';
import { ComplianceBalance } from '../../domain/entities/Route';
import { ComplianceCalculator } from '../../domain/services/ComplianceCalculator';

export class CalculateCBUseCase {
  constructor(
    private complianceRepo: ComplianceRepository,
    private routeRepo: RouteRepository
  ) {}

  async execute(shipId: string, year: number): Promise<ComplianceBalance> {
    // Check if CB already calculated
    const existing = await this.complianceRepo.findCB(shipId, year);
    if (existing) {
      return existing;
    }

    // For demo: use route data to calculate CB
    // In production, this would use actual ship operational data
    const routes = await this.routeRepo.findAll({ year });
    if (routes.length === 0) {
      throw new Error(`No route data for year ${year}`);
    }

    const route = routes[0]; // Simplified: use first route
    const { cbGco2eq, energyInScope, targetIntensity } = ComplianceCalculator.calculateCB(
      route.ghgIntensity,
      route.fuelConsumption,
      year
    );

    const cb = await this.complianceRepo.saveCB({
      shipId,
      year,
      cbGco2eq,
      actualIntensity: route.ghgIntensity,
      targetIntensity,
      energyInScope,
    });

    return cb;
  }
}