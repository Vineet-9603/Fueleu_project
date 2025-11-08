// backend/src/core/application/usecases/SetBaselineUseCase.ts

import { RouteRepository } from '../../ports/outbound/RouteRepository';
import { Route } from '../../domain/entities/Route';

export class SetBaselineUseCase {
  constructor(private routeRepo: RouteRepository) {}

  async execute(routeId: string): Promise<Route> {
    const route = await this.routeRepo.findByRouteId(routeId);
    if (!route) {
      throw new Error(`Route ${routeId} not found`);
    }
    
    return await this.routeRepo.setBaseline(routeId);
  }
}