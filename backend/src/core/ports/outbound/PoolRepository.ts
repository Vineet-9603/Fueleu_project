// backend/src/core/ports/outbound/PoolRepository.ts

import { Pool, PoolMember } from '../../domain/entities/Route';

/**
 * Pool Repository Port (Outbound)
 * Manages pooling operations (Article 21)
 */
export interface PoolRepository {
  createPool(pool: {
    year: number;
    members: Array<{
      shipId: string;
      cbBefore: number;
      cbAfter: number;
    }>;
  }): Promise<Pool>;
  
  findPoolsByYear(year: number): Promise<Pool[]>;
  findPoolById(id: number): Promise<Pool | null>;
}