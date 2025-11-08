
// backend/src/adapters/inbound/http/controllers/ComplianceController.ts

import { Request, Response } from 'express';
import { CalculateCBUseCase } from '../../../../core/application/usecases/CalculateCBUseCase';

export class ComplianceController {
  constructor(private calculateCBUseCase: CalculateCBUseCase) {}

  /**
   * GET /compliance/cb?shipId=xxx&year=2025
   * Calculate and retrieve compliance balance
   */
  getCB = async (req: Request, res: Response): Promise<void> => {
    try {
      const { shipId, year } = req.query;

      if (!shipId || !year) {
        res.status(400).json({ success: false, error: 'shipId and year required' });
        return;
      }

      const cb = await this.calculateCBUseCase.execute(
        shipId as string,
        parseInt(year as string)
      );

      res.json({ success: true, data: cb });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  };

  /**
   * GET /compliance/adjusted-cb?shipId=xxx&year=2025
   * Get adjusted CB after banking operations
   */
  getAdjustedCB = async (req: Request, res: Response): Promise<void> => {
    try {
      const { shipId, year } = req.query;

      if (!shipId || !year) {
        res.status(400).json({ success: false, error: 'shipId and year required' });
        return;
      }

      // For now, return same as CB (would calculate adjustments in production)
      const cb = await this.calculateCBUseCase.execute(
        shipId as string,
        parseInt(year as string)
      );

      res.json({ success: true, data: cb });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  };
}

// ==========================================
