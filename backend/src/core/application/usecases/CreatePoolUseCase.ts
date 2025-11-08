import { PoolRepository } from '../../ports/outbound/PoolRepository';
import { ComplianceRepository } from '../../ports/outbound/ComplianceRepository';
import { Pool } from '../../domain/entities/Route';
import { ComplianceCalculator } from '../../domain/services/ComplianceCalculator';

export class CreatePoolUseCase {
  constructor(
    private poolRepo: PoolRepository,
    private complianceRepo: ComplianceRepository
  ) {}

  async execute(year: number, shipIds: string[]): Promise<Pool> {
    // Get adjusted CB for each ship
    const members: Array<{ shipId: string; cbBefore: number }> = [];
    
    for (const shipId of shipIds) {
      const cb = await this.complianceRepo.findCB(shipId, year);
      if (!cb) {
        throw new Error(`No CB record for ship ${shipId} in ${year}`);
      }
      members.push({ shipId, cbBefore: cb.cbGco2eq });
    }

    // Allocate using greedy algorithm
    const allocated = ComplianceCalculator.allocatePool(members);

    // Validate pool
    const validation = ComplianceCalculator.validatePool(allocated);
    if (!validation.valid) {
      throw new Error(`Invalid pool: ${validation.errors.join(', ')}`);
    }

    // Create pool
    const pool = await this.poolRepo.createPool({
      year,
      members: allocated,
    });

    return pool;
  }
}