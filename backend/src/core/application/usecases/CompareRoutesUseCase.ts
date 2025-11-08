import { RouteRepository } from '../../ports/outbound/RouteRepository';
import { RouteComparison } from '../../domain/entities/Route';
import { ComplianceCalculator } from '../../domain/services/ComplianceCalculator';

export class CompareRoutesUseCase {
  constructor(private routeRepo: RouteRepository) {}

  async execute(): Promise<RouteComparison[]> {
    const baseline = await this.routeRepo.findBaseline();
    if (!baseline) {
      throw new Error('No baseline route set');
    }

    const allRoutes = await this.routeRepo.findAll();
    const comparisons: RouteComparison[] = [];

    for (const route of allRoutes) {
      if (route.id === baseline.id) continue; // Skip baseline itself
      
      const comparison = ComplianceCalculator.calculateComparison(baseline, route);
      comparisons.push(comparison);
    }

    return comparisons;
  }
}