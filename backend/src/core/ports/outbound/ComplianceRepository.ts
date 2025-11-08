// backend/src/core/ports/outbound/ComplianceRepository.ts

import { ComplianceBalance, BankEntry } from '../../domain/entities/Route';

/**
 * Compliance Repository Port (Outbound)
 * Handles compliance balance and banking data
 */
export interface ComplianceRepository {
  // Compliance Balance
  findCB(shipId: string, year: number): Promise<ComplianceBalance | null>;
  saveCB(cb: Omit<ComplianceBalance, 'id' | 'createdAt'>): Promise<ComplianceBalance>;
  
  // Banking
  findBankEntries(shipId: string, year?: number): Promise<BankEntry[]>;
  createBankEntry(entry: Omit<BankEntry, 'id' | 'createdAt'>): Promise<BankEntry>;
  updateBankEntry(id: number, applied: number): Promise<BankEntry>;
  getAvailableBank(shipId: string): Promise<number>;
}