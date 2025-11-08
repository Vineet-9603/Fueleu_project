
// backend/src/adapters/inbound/http/controllers/BankingController.ts

import { Request, Response } from 'express';
import { BankSurplusUseCase } from '../../../../core/application/usecases/BankSurplusUseCase';
import { ApplyBankedUseCase } from '../../../../core/application/usecases/ApplyBankedUseCase';
import { ComplianceRepository } from '../../../../core/ports/outbound/ComplianceRepository';

export class BankingController {
  constructor(
    private bankSurplusUseCase: BankSurplusUseCase,
    private applyBankedUseCase: ApplyBankedUseCase,
    private complianceRepo: ComplianceRepository
  ) {}

  /**
   * GET /banking/records?shipId=xxx&year=2025
   * Get banking records
   */
  getRecords = async (req: Request, res: Response): Promise<void> => {
    try {
      const { shipId, year } = req.query;

      if (!shipId) {
        res.status(400).json({ success: false, error: 'shipId required' });
        return;
      }

      const records = await this.complianceRepo.findBankEntries(
        shipId as string,
        year ? parseInt(year as string) : undefined
      );

      res.json({ success: true, data: records });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  };

  /**
   * POST /banking/bank
   * Bank positive CB surplus
   */
  bankSurplus = async (req: Request, res: Response): Promise<void> => {
    try {
      const { shipId, year, amount } = req.body;

      if (!shipId || !year || amount === undefined) {
        res.status(400).json({ success: false, error: 'shipId, year, and amount required' });
        return;
      }

      const entry = await this.bankSurplusUseCase.execute(shipId, year, amount);
      res.json({ success: true, data: entry });
    } catch (error) {
      res.status(400).json({ success: false, error: (error as Error).message });
    }
  };

  /**
   * POST /banking/apply
   * Apply banked surplus to deficit
   */
  applyBanked = async (req: Request, res: Response): Promise<void> => {
    try {
      const { shipId, year, amount } = req.body;

      if (!shipId || !year || amount === undefined) {
        res.status(400).json({ success: false, error: 'shipId, year, and amount required' });
        return;
      }

      const result = await this.applyBankedUseCase.execute(shipId, year, amount);
      res.json({ success: true, data: result });
    } catch (error) {
      res.status(400).json({ success: false, error: (error as Error).message });
    }
  };
}

// ==========================================
