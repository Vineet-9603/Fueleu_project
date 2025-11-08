// frontend/src/core/domain/entities/types.ts

/**
 * Domain Entities - Frontend
 * Mirrors backend domain models for type safety
 */

export interface Route {
  id: number;
  routeId: string;
  vesselType: VesselType;
  fuelType: FuelType;
  year: number;
  ghgIntensity: number;
  fuelConsumption: number;
  distance: number;
  totalEmissions: number;
  isBaseline: boolean;
}

export type VesselType = 'CONTAINER' | 'TANKER' | 'BULK_CARRIER' | 'RO_RO' | 'GENERAL_CARGO';
export type FuelType = 'HFO' | 'VLSFO' | 'MGO' | 'LNG' | 'METHANOL' | 'AMMONIA';

export interface RouteComparison {
  baseline: Route;
  comparison: Route;
  percentDiff: number;
  compliant: boolean;
  targetIntensity: number;
}

export interface ComplianceBalance {
  id: number;
  shipId: string;
  year: number;
  cbGco2eq: number;
  actualIntensity: number;
  targetIntensity: number;
  energyInScope: number;
}

export interface BankEntry {
  id: number;
  shipId: string;
  year: number;
  amountGco2eq: number;
  applied: number;
  remaining: number;
}

export interface Pool {
  id: number;
  year: number;
  members: PoolMember[];
  totalCbBefore: number;
  totalCbAfter: number;
  valid: boolean;
}

export interface PoolMember {
  poolId: number;
  shipId: string;
  cbBefore: number;
  cbAfter: number;
  isDeficit: boolean;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}