// backend/src/adapters/outbound/postgres/ComplianceRepositoryImpl.ts

import { Pool } from 'pg';
import { ComplianceRepository } from '../../../core/ports/outbound/ComplianceRepository';
import { ComplianceBalance, BankEntry } from '../../../core/domain/entities/Route';

export class ComplianceRepositoryImpl implements ComplianceRepository {
  constructor(private db: Pool) {}

  async findCB(shipId: string, year: number): Promise<ComplianceBalance | null> {
    const result = await this.db.query(
      'SELECT * FROM ship_compliance WHERE ship_id = $1 AND year = $2',
      [shipId, year]
    );
    return result.rows[0] ? this.mapCBToEntity(result.rows[0]) : null;
  }

  async saveCB(cb: Omit<ComplianceBalance, 'id' | 'createdAt'>): Promise<ComplianceBalance> {
    const result = await this.db.query(
      `INSERT INTO ship_compliance (
        ship_id, year, cb_gco2eq, actual_intensity, target_intensity, energy_in_scope
      ) VALUES ($1, $2, $3, $4, $5, $6)
      ON CONFLICT (ship_id, year) 
      DO UPDATE SET cb_gco2eq = $3, actual_intensity = $4, target_intensity = $5, energy_in_scope = $6
      RETURNING *`,
      [cb.shipId, cb.year, cb.cbGco2eq, cb.actualIntensity, cb.targetIntensity, cb.energyInScope]
    );
    return this.mapCBToEntity(result.rows[0]);
  }

  async findBankEntries(shipId: string, year?: number): Promise<BankEntry[]> {
    let query = 'SELECT * FROM bank_entries WHERE ship_id = $1';
    const params: any[] = [shipId];

    if (year) {
      query += ' AND year = $2';
      params.push(year);
    }

    query += ' ORDER BY created_at ASC';

    const result = await this.db.query(query, params);
    return result.rows.map(this.mapBankToEntity);
  }

  async createBankEntry(entry: Omit<BankEntry, 'id' | 'createdAt'>): Promise<BankEntry> {
    const result = await this.db.query(
      `INSERT INTO bank_entries (ship_id, year, amount_gco2eq, applied, remaining)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [entry.shipId, entry.year, entry.amountGco2eq, entry.applied, entry.remaining]
    );
    return this.mapBankToEntity(result.rows[0]);
  }

  async updateBankEntry(id: number, applied: number): Promise<BankEntry> {
    const result = await this.db.query(
      `UPDATE bank_entries 
       SET applied = applied + $2, remaining = amount_gco2eq - (applied + $2)
       WHERE id = $1 RETURNING *`,
      [id, applied]
    );
    return this.mapBankToEntity(result.rows[0]);
  }

  async getAvailableBank(shipId: string): Promise<number> {
    const result = await this.db.query(
      'SELECT SUM(remaining) as total FROM bank_entries WHERE ship_id = $1',
      [shipId]
    );
    return parseFloat(result.rows[0]?.total || '0');
  }

  private mapCBToEntity(row: any): ComplianceBalance {
    return {
      id: row.id,
      shipId: row.ship_id,
      year: row.year,
      cbGco2eq: parseFloat(row.cb_gco2eq),
      actualIntensity: parseFloat(row.actual_intensity),
      targetIntensity: parseFloat(row.target_intensity),
      energyInScope: parseFloat(row.energy_in_scope),
      createdAt: row.created_at,
    };
  }

  private mapBankToEntity(row: any): BankEntry {
    return {
      id: row.id,
      shipId: row.ship_id,
      year: row.year,
      amountGco2eq: parseFloat(row.amount_gco2eq),
      applied: parseFloat(row.applied),
      remaining: parseFloat(row.remaining),
      createdAt: row.created_at,
    };
  }
}