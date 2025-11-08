
// backend/src/adapters/inbound/http/controllers/PoolController.ts

import { Request, Response } from 'express';
import { CreatePoolUseCase } from '../../../../core/application/usecases/CreatePoolUseCase';

export class PoolController {
  constructor(private createPoolUseCase: CreatePoolUseCase) {}

  /**
   * POST /pools
   * Create a pooling arrangement
   */
  createPool = async (req: Request, res: Response): Promise<void> => {
    try {
      const { year, shipIds } = req.body;

      if (!year || !shipIds || !Array.isArray(shipIds)) {
        res.status(400).json({ 
          success: false, 
          error: 'year and shipIds (array) required' 
        });
        return;
      }

      const pool = await this.createPoolUseCase.execute(year, shipIds);
      res.json({ success: true, data: pool });
    } catch (error) {
      res.status(400).json({ success: false, error: (error as Error).message });
    }
  };
}