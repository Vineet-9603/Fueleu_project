// frontend/src/adapters/infrastructure/apiClient.ts

import axios, { AxiosInstance } from 'axios';
import { Route, RouteComparison, ComplianceBalance, BankEntry, Pool, ApiResponse } from '../../core/domain/entities/types';

/**
 * API Client - Infrastructure Adapter (Outbound Port)
 * Handles all HTTP communication with backend
 */
class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
      headers: {
        'Content-Type': 'application/json',
      },
    });
  }

  // === ROUTES ===
  async getRoutes(filters?: {
    vesselType?: string;
    fuelType?: string;
    year?: number;
  }): Promise<Route[]> {
    const response = await this.client.get<ApiResponse<Route[]>>('/routes', { params: filters });
    return response.data.data || [];
  }

  async setBaseline(routeId: string): Promise<Route> {
    const response = await this.client.post<ApiResponse<Route>>(`/routes/${routeId}/baseline`);
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to set baseline');
    }
    return response.data.data;
  }

  async getComparison(): Promise<RouteComparison[]> {
    const response = await this.client.get<ApiResponse<RouteComparison[]>>('/routes/comparison');
    return response.data.data || [];
  }

  // === COMPLIANCE ===
  async getCB(shipId: string, year: number): Promise<ComplianceBalance> {
    const response = await this.client.get<ApiResponse<ComplianceBalance>>('/compliance/cb', {
      params: { shipId, year },
    });
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to get CB');
    }
    return response.data.data;
  }

  async getAdjustedCB(shipId: string, year: number): Promise<ComplianceBalance> {
    const response = await this.client.get<ApiResponse<ComplianceBalance>>('/compliance/adjusted-cb', {
      params: { shipId, year },
    });
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to get adjusted CB');
    }
    return response.data.data;
  }

  // === BANKING ===
  async getBankRecords(shipId: string, year?: number): Promise<BankEntry[]> {
    const response = await this.client.get<ApiResponse<BankEntry[]>>('/banking/records', {
      params: { shipId, year },
    });
    return response.data.data || [];
  }

  async bankSurplus(shipId: string, year: number, amount: number): Promise<BankEntry> {
    const response = await this.client.post<ApiResponse<BankEntry>>('/banking/bank', {
      shipId,
      year,
      amount,
    });
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to bank surplus');
    }
    return response.data.data;
  }

  async applyBanked(shipId: string, year: number, amount: number): Promise<{
    cbBefore: number;
    applied: number;
    cbAfter: number;
  }> {
    const response = await this.client.post<ApiResponse<any>>('/banking/apply', {
      shipId,
      year,
      amount,
    });
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to apply banked');
    }
    return response.data.data;
  }

  // === POOLING ===
  async createPool(year: number, shipIds: string[]): Promise<Pool> {
    const response = await this.client.post<ApiResponse<Pool>>('/pools', {
      year,
      shipIds,
    });
    if (!response.data.success || !response.data.data) {
      throw new Error(response.data.error || 'Failed to create pool');
    }
    return response.data.data;
  }
}

export const apiClient = new ApiClient();