// backend/src/core/application/usecases/ApplyBankedUseCase.ts

import { ComplianceRepository } from '../../ports/outbound/ComplianceRepository';
import { ComplianceCalculator } from '../../domain/services/ComplianceCalculator';

export class ApplyBankedUseCase {
  constructor(private complianceRepo: ComplianceRepository) {}

  async execute(shipId: string, year: number, amount: number): Promise<{
    cbBefore: number;
    applied: number;
    cbAfter: number;
  }> {
    // Get available banked amount
    const available = await this.complianceRepo.getAvailableBank(shipId);

    // Validate
    if (!ComplianceCalculator.canApplyBank(amount, available)) {
      throw new Error(`Insufficient banked amount. Available: ${available}, Requested: ${amount}`);
    }

    // Get current CB
    const cb = await this.complianceRepo.findCB(shipId, year);
    if (!cb) {
      throw new Error(`No CB record found for ${shipId} in ${year}`);
    }

    // Apply banked surplus
    const cbAfter = cb.cbGco2eq + amount;

    // Update bank entries (simplified: would need to track which entries applied)
    // In production, maintain detailed audit trail

    return {
      cbBefore: cb.cbGco2eq,
      applied: amount,
      cbAfter,
    };
  }
}