import { Transaction } from "../entities/Transaction";
import { DateRange } from "../value-objects/DateRange";

/**
 * ITransactionRepository
 *
 * Contract for Transaction persistence.
 * Defined in Domain layer — implemented in Infrastructure.
 */
export interface ITransactionRepository {
  findById(id: string): Promise<Transaction | null>;
  findAll(): Promise<Transaction[]>;
  findByDateRange(dateRange: DateRange): Promise<Transaction[]>;
  findByAccountId(accountId: string): Promise<Transaction[]>;
  findByCategoryId(categoryId: string): Promise<Transaction[]>;
  create(transaction: Transaction): Promise<void>;
  update(transaction: Transaction): Promise<void>;
  delete(id: string): Promise<void>;

  /**
   * Aggregation queries for reporting.
   */
  getTotalByDateRange(dateRange: DateRange): Promise<number>;
  getTotalByCategory(
    dateRange: DateRange,
  ): Promise<{ categoryId: string; total: number }[]>;
  getTotalByAccount(
    dateRange: DateRange,
  ): Promise<{ accountId: string; total: number }[]>;
  getMonthlyTotals(year: number): Promise<{ month: number; total: number }[]>;
}
