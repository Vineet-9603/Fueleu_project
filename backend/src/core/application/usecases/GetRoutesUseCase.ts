import { RouteRepository, RouteFilters } from '../../ports/outbound/RouteRepository';
import { Route } from '../../domain/entities/Route';

/**
 * Get Routes Use Case
 * Application service - orchestrates domain logic and repositories
 */
export class GetRoutesUseCase {
  constructor(private routeRepo: RouteRepository) {}

  async execute(filters?: RouteFilters): Promise<Route[]> {
    return await this.routeRepo.findAll(filters);
  }
}