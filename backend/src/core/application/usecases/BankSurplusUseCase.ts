// backend/src/core/application/usecases/BankSurplusUseCase.ts

import { ComplianceRepository } from '../../ports/outbound/ComplianceRepository';
import { BankEntry } from '../../domain/entities/Route';
import { ComplianceCalculator } from '../../domain/services/ComplianceCalculator';

export class BankSurplusUseCase {
  constructor(private complianceRepo: ComplianceRepository) {}

  async execute(shipId: string, year: number, amount: number): Promise<BankEntry> {
    // Validate: can only bank positive CB
    if (!ComplianceCalculator.canBank(amount)) {
      throw new Error('Cannot bank non-positive amount');
    }

    const entry = await this.complianceRepo.createBankEntry({
      shipId,
      year,
      amountGco2eq: amount,
      applied: 0,
      remaining: amount,
    });

    return entry;
  }
}