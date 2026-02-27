import { type Transaction } from '../entities/transaction';
import { type Settlement } from '../entities/settlement';
import { type ISettlementStrategy } from '../strategies/i-settlement-strategy';

/**
 * SettlementEngine — Domain Service
 *
 * Orchestrates settlement creation and updates based on transaction state.
 * Delegates computation to an ISettlementStrategy (Strategy pattern).
 *
 * This service is pure domain logic — no DB calls, no framework deps.
 */
export class SettlementEngine {
  constructor(private readonly strategy: ISettlementStrategy) {}

  /**
   * Evaluates a transaction and returns a Settlement if needed.
   */
  evaluate(transaction: Transaction): Settlement | null {
    return this.strategy.calculateSettlement(transaction);
  }

  /**
   * Re-evaluates when a transaction is updated.
   * Returns:
   *   - { action: 'create', settlement } → new settlement needed
   *   - { action: 'update', settlement } → existing settlement needs amount update
   *   - { action: 'delete' } → settlement no longer needed
   *   - { action: 'none' } → no change
   */
  reevaluate(transaction: Transaction, existingSettlement: Settlement | null): SettlementAction {
    const needsSettlement = this.strategy.shouldCreateSettlement(transaction);

    if (needsSettlement && !existingSettlement) {
      const settlement = this.strategy.calculateSettlement(transaction);
      return settlement ? { action: 'create', settlement } : { action: 'none' };
    }

    if (needsSettlement && existingSettlement) {
      existingSettlement.updateAmount(transaction.amount.amount);
      return { action: 'update', settlement: existingSettlement };
    }

    if (!needsSettlement && existingSettlement) {
      return { action: 'delete' };
    }

    return { action: 'none' };
  }
}

export type SettlementAction =
  | { action: 'create'; settlement: Settlement }
  | { action: 'update'; settlement: Settlement }
  | { action: 'delete' }
  | { action: 'none' };
