// backend/tests/unit/domain/ComplianceCalculator.test.ts

import { ComplianceCalculator } from '../../../src/core/domain/services/ComplianceCalculator';
import { Route } from '../../../src/core/domain/entities/Route';

/**
 * Unit Tests for ComplianceCalculator Domain Service
 * Tests core business logic without infrastructure dependencies
 */
describe('ComplianceCalculator', () => {
  
  describe('calculateComparison', () => {
    const mockBaseline: Route = {
      id: 1,
      routeId: 'ROUTE-001',
      vesselType: 'CONTAINER',
      fuelType: 'VLSFO',
      year: 2025,
      ghgIntensity: 91.16,
      fuelConsumption: 1000,
      distance: 5000,
      totalEmissions: 3200,
      isBaseline: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    it('should calculate comparison with lower intensity as compliant', () => {
      const comparison: Route = { ...mockBaseline, ghgIntensity: 88.5, isBaseline: false };
      
      const result = ComplianceCalculator.calculateComparison(mockBaseline, comparison);
      
      expect(result.percentDiff).toBe(-2.92); // ((88.5/91.16) - 1) * 100
      expect(result.compliant).toBe(true); // 88.5 <= 89.3368
      expect(result.targetIntensity).toBe(89.3368);
    });

    it('should calculate comparison with higher intensity as non-compliant', () => {
      const comparison: Route = { ...mockBaseline, ghgIntensity: 95.2, isBaseline: false };
      
      const result = ComplianceCalculator.calculateComparison(mockBaseline, comparison);
      
      expect(result.percentDiff).toBe(4.43); // ((95.2/91.16) - 1) * 100
      expect(result.compliant).toBe(false); // 95.2 > 89.3368
    });

    it('should handle edge case: exactly at target', () => {
      const comparison: Route = { ...mockBaseline, ghgIntensity: 89.3368, isBaseline: false };
      
      const result = ComplianceCalculator.calculateComparison(mockBaseline, comparison);
      
      expect(result.compliant).toBe(true); // Exactly at target is compliant
    });
  });

  describe('calculateCB', () => {
    it('should calculate positive CB (surplus) when actual < target', () => {
      const actualIntensity = 85.0; // Below target
      const fuelConsumption = 1000; // tonnes
      const year = 2025;

      const result = ComplianceCalculator.calculateCB(actualIntensity, fuelConsumption, year);

      // Energy = 1000 * 41000 = 41,000,000 MJ
      // CB = (89.3368 - 85.0) * 41,000,000 = 177,808,800 gCO₂eq
      expect(result.energyInScope).toBe(41000000);
      expect(result.targetIntensity).toBe(89.3368);
      expect(result.cbGco2eq).toBeGreaterThan(0); // Surplus
      expect(result.cbGco2eq).toBeCloseTo(177808800, 0);
    });

    it('should calculate negative CB (deficit) when actual > target', () => {
      const actualIntensity = 95.0; // Above target
      const fuelConsumption = 1000;
      const year = 2025;

      const result = ComplianceCalculator.calculateCB(actualIntensity, fuelConsumption, year);

      // CB = (89.3368 - 95.0) * 41,000,000 = -232,198,800 gCO₂eq
      expect(result.cbGco2eq).toBeLessThan(0); // Deficit
      expect(result.cbGco2eq).toBeCloseTo(-232198800, 0);
    });

    it('should calculate zero CB when actual = target', () => {
      const actualIntensity = 89.3368; // Exactly at target
      const fuelConsumption = 1000;
      const year = 2025;

      const result = ComplianceCalculator.calculateCB(actualIntensity, fuelConsumption, year);

      expect(result.cbGco2eq).toBeCloseTo(0, 2);
    });
  });

  describe('canBank', () => {
    it('should allow banking positive CB', () => {
      expect(ComplianceCalculator.canBank(1000)).toBe(true);
      expect(ComplianceCalculator.canBank(0.01)).toBe(true);
    });

    it('should not allow banking zero or negative CB', () => {
      expect(ComplianceCalculator.canBank(0)).toBe(false);
      expect(ComplianceCalculator.canBank(-1000)).toBe(false);
    });
  });

  describe('canApplyBank', () => {
    it('should allow applying amount within available', () => {
      expect(ComplianceCalculator.canApplyBank(500, 1000)).toBe(true);
      expect(ComplianceCalculator.canApplyBank(1000, 1000)).toBe(true);
    });

    it('should not allow applying more than available', () => {
      expect(ComplianceCalculator.canApplyBank(1500, 1000)).toBe(false);
    });

    it('should not allow applying zero or negative', () => {
      expect(ComplianceCalculator.canApplyBank(0, 1000)).toBe(false);
      expect(ComplianceCalculator.canApplyBank(-100, 1000)).toBe(false);
    });
  });

  describe('validatePool', () => {
    it('should validate pool with positive total CB', () => {
      const members = [
        { cbBefore: 1000, cbAfter: 500 },   // Surplus ship
        { cbBefore: -500, cbAfter: 0 },     // Deficit ship improved
      ];

      const result = ComplianceCalculator.validatePool(members);

      expect(result.valid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject pool with negative total CB', () => {
      const members = [
        { cbBefore: -1000, cbAfter: -500 },
        { cbBefore: -500, cbAfter: -250 },
      ];

      const result = ComplianceCalculator.validatePool(members);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Pool total CB must be non-negative');
    });

    it('should reject pool where deficit ship exits worse', () => {
      const members = [
        { cbBefore: 1000, cbAfter: 1200 },  // Surplus improves (ok)
        { cbBefore: -500, cbAfter: -600 },  // Deficit worsens (violation)
      ];

      const result = ComplianceCalculator.validatePool(members);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Deficit ship cannot exit worse than before');
    });

    it('should reject pool where surplus ship exits negative', () => {
      const members = [
        { cbBefore: 500, cbAfter: -100 },   // Surplus exits negative (violation)
        { cbBefore: -200, cbAfter: 100 },   // Deficit improves (ok)
      ];

      const result = ComplianceCalculator.validatePool(members);

      expect(result.valid).toBe(false);
      expect(result.errors).toContain('Surplus ship cannot exit with negative CB');
    });
  });

  describe('allocatePool', () => {
    it('should transfer surplus to deficit in greedy manner', () => {
      const members = [
        { shipId: 'SHIP-001', cbBefore: 1000 },  // Surplus
        { shipId: 'SHIP-002', cbBefore: -500 },  // Deficit
      ];

      const result = ComplianceCalculator.allocatePool(members);

      expect(result).toHaveLength(2);
      expect(result.find(m => m.shipId === 'SHIP-001')?.cbAfter).toBe(500);   // Gave 500
      expect(result.find(m => m.shipId === 'SHIP-002')?.cbAfter).toBe(0);     // Received 500
    });

    it('should handle multiple deficits', () => {
      const members = [
        { shipId: 'SHIP-001', cbBefore: 1500 },  // Large surplus
        { shipId: 'SHIP-002', cbBefore: -500 },  // Deficit 1
        { shipId: 'SHIP-003', cbBefore: -800 },  // Deficit 2
      ];

      const result = ComplianceCalculator.allocatePool(members);

      expect(result.find(m => m.shipId === 'SHIP-001')?.cbAfter).toBe(200);  // 1500 - 500 - 800
      expect(result.find(m => m.shipId === 'SHIP-002')?.cbAfter).toBe(0);
      expect(result.find(m => m.shipId === 'SHIP-003')?.cbAfter).toBe(0);
    });

    it('should not allocate if no surplus available', () => {
      const members = [
        { shipId: 'SHIP-001', cbBefore: -500 },
        { shipId: 'SHIP-002', cbBefore: -300 },
      ];

      const result = ComplianceCalculator.allocatePool(members);

      expect(result.find(m => m.shipId === 'SHIP-001')?.cbAfter).toBe(-500); // Unchanged
      expect(result.find(m => m.shipId === 'SHIP-002')?.cbAfter).toBe(-300); // Unchanged
    });
  });
});
