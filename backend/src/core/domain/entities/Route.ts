// backend/src/core/domain/entities/Route.ts

/**
 * Route Entity - Core domain model for maritime routes
 * Represents a shipping route with fuel consumption and emissions data
 */
export interface Route {
  id: number;
  routeId: string;
  vesselType: VesselType;
  fuelType: FuelType;
  year: number;
  ghgIntensity: number; // gCO₂e/MJ
  fuelConsumption: number; // tonnes
  distance: number; // km
  totalEmissions: number; // tonnes CO₂
  isBaseline: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type VesselType = 'CONTAINER' | 'TANKER' | 'BULK_CARRIER' | 'RO_RO' | 'GENERAL_CARGO';
export type FuelType = 'HFO' | 'VLSFO' | 'MGO' | 'LNG' | 'METHANOL' | 'AMMONIA';

/**
 * Route Comparison Result
 * Contains baseline vs comparison route with compliance metrics
 */
export interface RouteComparison {
  baseline: Route;
  comparison: Route;
  percentDiff: number; // ((comparison / baseline) - 1) * 100
  compliant: boolean; // true if comparison <= target (89.3368)
  targetIntensity: number; // 89.3368 gCO₂e/MJ (2% below 91.16)
}

/**
 * Compliance Balance Entity
 * Tracks compliance balance for a ship in a given year
 */
export interface ComplianceBalance {
  id: number;
  shipId: string;
  year: number;
  cbGco2eq: number; // Compliance Balance in gCO₂eq
  actualIntensity: number;
  targetIntensity: number;
  energyInScope: number; // MJ
  createdAt: Date;
}

/**
 * Bank Entry Entity
 * Represents banked surplus from positive CB
 */
export interface BankEntry {
  id: number;
  shipId: string;
  year: number;
  amountGco2eq: number; // Banked amount
  applied: number; // Amount already applied
  remaining: number; // Available to apply
  createdAt: Date;
}

/**
 * Pool Entity
 * Pooling of multiple ships' compliance balances (Article 21)
 */
export interface Pool {
  id: number;
  year: number;
  members: PoolMember[];
  totalCbBefore: number;
  totalCbAfter: number;
  valid: boolean; // Sum(adjusted CB) >= 0
  createdAt: Date;
}

/**
 * Pool Member
 * Individual ship's participation in a pool
 */
export interface PoolMember {
  poolId: number;
  shipId: string;
  cbBefore: number; // Adjusted CB before pooling
  cbAfter: number; // CB after pool allocation
  isDeficit: boolean;
}

/**
 * Domain Constants
 */
export const DOMAIN_CONSTANTS = {
  TARGET_INTENSITY_2025: 89.3368, // gCO₂e/MJ (2% reduction from 91.16)
  BASELINE_INTENSITY_2020: 91.16, // gCO₂e/MJ
  ENERGY_PER_TONNE_FUEL: 41000, // MJ/tonne (typical for marine fuel)
  REDUCTION_PERCENTAGE_2025: 0.02, // 2% reduction
} as const;