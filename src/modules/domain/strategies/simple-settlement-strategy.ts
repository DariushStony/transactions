import { type Transaction } from '../entities/transaction';
import { Settlement } from '../entities/settlement';
import { type ISettlementStrategy } from './i-settlement-strategy';

/**
 * SimpleSettlementStrategy
 *
 * Default implementation: if actualAccount != intendedAccount,
 * create a settlement where intendedAccount owes actualAccount
 * the full transaction amount.
 */
export class SimpleSettlementStrategy implements ISettlementStrategy {
  shouldCreateSettlement(transaction: Transaction): boolean {
    return transaction.requiresSettlement;
  }

  calculateSettlement(transaction: Transaction): Settlement | null {
    if (!this.shouldCreateSettlement(transaction)) {
      return null;
    }

    return Settlement.create({
      transactionId: transaction.id.value,
      // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
      fromAccountId: transaction.intendedAccountId!.value, // debtor
      toAccountId: transaction.actualAccountId.value, // creditor
      amount: transaction.amount.amount,
    });
  }
}
