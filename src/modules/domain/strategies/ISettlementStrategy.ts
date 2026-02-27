import { Transaction } from "../entities/Transaction";
import { Settlement } from "../entities/Settlement";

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
