import { type Settlement } from '../entities/settlement';

/**
 * AccountBalance represents the net balance between two accounts.
 */
export interface AccountBalance {
  fromAccountId: string;
  toAccountId: string;
  netAmount: number;
}

/**
 * ISettlementRepository
 *
 * Contract for Settlement persistence.
 * Defined in Domain layer — implemented in Infrastructure.
 */
export interface ISettlementRepository {
  findById(id: string): Promise<Settlement | null>;
  findAll(): Promise<Settlement[]>;
  findByTransactionId(transactionId: string): Promise<Settlement | null>;
  findUnconfirmed(): Promise<Settlement[]>;
  findByAccountId(accountId: string): Promise<Settlement[]>;
  create(settlement: Settlement): Promise<void>;
  update(settlement: Settlement): Promise<void>;
  delete(id: string): Promise<void>;
  deleteByTransactionId(transactionId: string): Promise<void>;

  /**
   * Get net unsettled balances between all account pairs.
   */
  getUnsettledBalances(): Promise<AccountBalance[]>;
}
