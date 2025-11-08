// backend/src/adapters/inbound/http/controllers/RouteController.ts

import { Request, Response } from 'express';
import { GetRoutesUseCase } from '../../../../core/application/usecases/GetRoutesUseCase';
import { SetBaselineUseCase } from '../../../../core/application/usecases/SetBaselineUseCase';
import { CompareRoutesUseCase } from '../../../../core/application/usecases/CompareRoutesUseCase';

/**
 * Route Controller - HTTP Adapter (Inbound Port)
 * Handles HTTP requests and delegates to use cases
 */
export class RouteController {
  constructor(
    private getRoutesUseCase: GetRoutesUseCase,
    private setBaselineUseCase: SetBaselineUseCase,
    private compareRoutesUseCase: CompareRoutesUseCase
  ) {}

  /**
   * GET /routes
   * Fetch all routes with optional filters
   */
  getRoutes = async (req: Request, res: Response): Promise<void> => {
    try {
      const { vesselType, fuelType, year } = req.query;
      
      const filters = {
        vesselType: vesselType as string | undefined,
        fuelType: fuelType as string | undefined,
        year: year ? parseInt(year as string) : undefined,
      };

      const routes = await this.getRoutesUseCase.execute(filters);
      res.json({ success: true, data: routes });
    } catch (error) {
      res.status(500).json({ success: false, error: (error as Error).message });
    }
  };

  /**
   * POST /routes/:routeId/baseline
   * Set a route as baseline
   */
  setBaseline = async (req: Request, res: Response): Promise<void> => {
    try {
      const { routeId } = req.params;
      const route = await this.setBaselineUseCase.execute(routeId);
      res.json({ success: true, data: route });
    } catch (error) {
      res.status(400).json({ success: false, error: (error as Error).message });
    }
  };

  /**
   * GET /routes/comparison
   * Compare all routes against baseline
   */
  getComparison = async (req: Request, res: Response): Promise<void> => {
    try {
      const comparisons = await this.compareRoutesUseCase.execute();
      res.json({ success: true, data: comparisons });
    } catch (error) {
      res.status(400).json({ success: false, error: (error as Error).message });
    }
  };
}

// ==========================================
