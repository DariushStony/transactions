import { type Transaction } from '../entities/transaction';
import { type Settlement } from '../entities/settlement';

/**
 * ISettlementStrategy
 *
 * Strategy interface for settlement computation.
 * Allows swapping settlement algorithms without modifying the engine.
 *
 * Open/Closed Principle: new strategies can be added without
 * changing existing code.
 */
export interface ISettlementStrategy {
  /**
   * Determines whether a transaction requires a settlement.
   */
  shouldCreateSettlement(transaction: Transaction): boolean;

  /**
   * Computes a Settlement from a mismatched transaction.
   * Returns null if no settlement is needed.
   */
  calculateSettlement(transaction: Transaction): Settlement | null;
}
