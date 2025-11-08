// backend/src/core/domain/services/ComplianceCalculator.ts

import { Route, RouteComparison, ComplianceBalance, DOMAIN_CONSTANTS } from '../entities/Route';

/**
 * ComplianceCalculator - Domain Service
 * Pure business logic for calculating compliance metrics
 * No dependencies on frameworks or infrastructure
 */
export class ComplianceCalculator {
  /**
   * Calculate Route Comparison
   * Compares a route against baseline with target intensity
   */
  static calculateComparison(baseline: Route, comparison: Route): RouteComparison {
    const percentDiff = ((comparison.ghgIntensity / baseline.ghgIntensity) - 1) * 100;
    const compliant = comparison.ghgIntensity <= DOMAIN_CONSTANTS.TARGET_INTENSITY_2025;

    return {
      baseline,
      comparison,
      percentDiff: Number(percentDiff.toFixed(2)),
      compliant,
      targetIntensity: DOMAIN_CONSTANTS.TARGET_INTENSITY_2025,
    };
  }

  /**
   * Calculate Compliance Balance (CB)
   * Formula: CB = (Target - Actual) × Energy in scope
   * 
   * @param actualIntensity - Actual GHG intensity (gCO₂e/MJ)
   * @param fuelConsumption - Fuel consumption in tonnes
   * @param year - Compliance year
   * @returns Compliance Balance in gCO₂eq
   */
  static calculateCB(
    actualIntensity: number,
    fuelConsumption: number,
    year: number
  ): { cbGco2eq: number; energyInScope: number; targetIntensity: number } {
    // Energy in scope (MJ) = fuel consumption (t) × 41,000 MJ/t
    const energyInScope = fuelConsumption * DOMAIN_CONSTANTS.ENERGY_PER_TONNE_FUEL;

    // Target intensity varies by year (2025 = 2% reduction)
    const targetIntensity = this.getTargetIntensity(year);

    // CB = (Target - Actual) × Energy
    // Positive CB = surplus, Negative CB = deficit
    const cbGco2eq = (targetIntensity - actualIntensity) * energyInScope;

    return {
      cbGco2eq: Number(cbGco2eq.toFixed(2)),
      energyInScope: Number(energyInScope.toFixed(2)),
      targetIntensity,
    };
  }

  /**
   * Get target intensity for a given year
   * 2025: 2% reduction from baseline (91.16)
   */
  private static getTargetIntensity(year: number): number {
    // For this assignment, we use 2025 target
    // In production, this would scale: 2026 = 6%, 2027 = 14.5%, etc.
    return DOMAIN_CONSTANTS.TARGET_INTENSITY_2025;
  }

  /**
   * Validate Banking Operation
   * Can only bank positive CB
   */
  static canBank(cbGco2eq: number): boolean {
    return cbGco2eq > 0;
  }

  /**
   * Validate Bank Application
   * Can only apply up to available banked amount
   */
  static canApplyBank(requestedAmount: number, availableAmount: number): boolean {
    return requestedAmount > 0 && requestedAmount <= availableAmount;
  }

  /**
   * Calculate Adjusted CB after banking
   * CB_adjusted = CB_original + applied_banked - newly_banked
   */
  static calculateAdjustedCB(
    originalCB: number,
    appliedFromBank: number,
    newlyBanked: number
  ): number {
    return originalCB + appliedFromBank - newlyBanked;
  }

  /**
   * Validate Pool Creation (Article 21)
   * Rules:
   * 1. Sum of adjusted CBs must be >= 0
   * 2. Deficit ship cannot exit worse
   * 3. Surplus ship cannot exit negative
   */
  static validatePool(members: Array<{ cbBefore: number; cbAfter: number }>): {
    valid: boolean;
    errors: string[];
  } {
    const errors: string[] = [];

    // Rule 1: Sum of adjusted CBs >= 0
    const totalBefore = members.reduce((sum, m) => sum + m.cbBefore, 0);
    if (totalBefore < 0) {
      errors.push('Pool total CB must be non-negative');
    }

    // Rule 2 & 3: Check each member
    for (const member of members) {
      const isDeficit = member.cbBefore < 0;
      
      if (isDeficit && member.cbAfter < member.cbBefore) {
        errors.push('Deficit ship cannot exit worse than before');
      }
      
      if (!isDeficit && member.cbAfter < 0) {
        errors.push('Surplus ship cannot exit with negative CB');
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Greedy Pool Allocation Algorithm
   * Sort members by CB descending, transfer surplus to deficits
   */
  static allocatePool(members: Array<{ shipId: string; cbBefore: number }>): Array<{
    shipId: string;
    cbBefore: number;
    cbAfter: number;
  }> {
    // Sort descending by CB (surplus first)
    const sorted = [...members].sort((a, b) => b.cbBefore - a.cbBefore);
    
    const result = sorted.map(m => ({ ...m, cbAfter: m.cbBefore }));
    
    // Transfer surplus to deficits
    for (let i = 0; i < result.length; i++) {
      if (result[i].cbAfter <= 0) continue; // No surplus to give
      
      for (let j = result.length - 1; j > i; j--) {
        if (result[j].cbAfter >= 0) continue; // Not a deficit
        
        const available = result[i].cbAfter;
        const needed = Math.abs(result[j].cbAfter);
        const transfer = Math.min(available, needed);
        
        result[i].cbAfter -= transfer;
        result[j].cbAfter += transfer;
        
        if (result[i].cbAfter === 0) break; // No more surplus
      }
    }
    
    return result;
  }
}