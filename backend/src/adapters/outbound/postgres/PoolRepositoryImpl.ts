// backend/src/adapters/outbound/postgres/PoolRepositoryImpl.ts

import { Pool as PgPool } from 'pg';
import { PoolRepository } from '../../../core/ports/outbound/PoolRepository';
import { Pool, PoolMember } from '../../../core/domain/entities/Route';

export class PoolRepositoryImpl implements PoolRepository {
  constructor(private db: PgPool) {}

  async createPool(pool: {
    year: number;
    members: Array<{ shipId: string; cbBefore: number; cbAfter: number }>;
  }): Promise<Pool> {
    const client = await this.db.connect();
    try {
      await client.query('BEGIN');

      // Create pool record
      const poolResult = await client.query(
        'INSERT INTO pools (year) VALUES ($1) RETURNING *',
        [pool.year]
      );
      const poolId = poolResult.rows[0].id;

      // Insert members
      const members: PoolMember[] = [];
      for (const member of pool.members) {
        const memberResult = await client.query(
          `INSERT INTO pool_members (pool_id, ship_id, cb_before, cb_after)
           VALUES ($1, $2, $3, $4) RETURNING *`,
          [poolId, member.shipId, member.cbBefore, member.cbAfter]
        );
        members.push({
          poolId,
          shipId: member.shipId,
          cbBefore: parseFloat(memberResult.rows[0].cb_before),
          cbAfter: parseFloat(memberResult.rows[0].cb_after),
          isDeficit: member.cbBefore < 0,
        });
      }

      await client.query('COMMIT');

      const totalCbBefore = members.reduce((sum, m) => sum + m.cbBefore, 0);
      const totalCbAfter = members.reduce((sum, m) => sum + m.cbAfter, 0);

      return {
        id: poolId,
        year: pool.year,
        members,
        totalCbBefore,
        totalCbAfter,
        valid: totalCbBefore >= 0,
        createdAt: poolResult.rows[0].created_at,
      };
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async findPoolsByYear(year: number): Promise<Pool[]> {
    const result = await this.db.query('SELECT * FROM pools WHERE year = $1', [year]);
    // Implementation simplified for assignment
    return [];
  }

  async findPoolById(id: number): Promise<Pool | null> {
    // Implementation simplified for assignment
    return null;
  }
}