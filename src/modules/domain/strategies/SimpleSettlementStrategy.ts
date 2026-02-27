import { Transaction } from "../entities/Transaction";
import { Settlement } from "../entities/Settlement";
import { ISettlementStrategy } from "./ISettlementStrategy";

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
      fromAccountId: transaction.intendedAccountId!.value, // debtor
      toAccountId: transaction.actualAccountId.value, // creditor
      amount: transaction.amount.amount,
    });
  }
}
