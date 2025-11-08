// backend/src/core/ports/outbound/RouteRepository.ts

import { Route } from '../../domain/entities/Route';

/**
 * Route Repository Port (Outbound)
 * Defines contract for data persistence - implementation agnostic
 */
export interface RouteRepository {
  findAll(filters?: RouteFilters): Promise<Route[]>;
  findById(id: number): Promise<Route | null>;
  findByRouteId(routeId: string): Promise<Route | null>;
  findBaseline(): Promise<Route | null>;
  setBaseline(routeId: string): Promise<Route>;
  create(route: Omit<Route, 'id' | 'createdAt' | 'updatedAt'>): Promise<Route>;
}

export interface RouteFilters {
  vesselType?: string;
  fuelType?: string;
  year?: number;
}