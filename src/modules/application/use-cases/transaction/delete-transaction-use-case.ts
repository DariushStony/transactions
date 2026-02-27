import { type ITransactionRepository } from '@/modules/domain/repositories/i-transaction-repository';
import { type ISettlementRepository } from '@/modules/domain/repositories/i-settlement-repository';
import { EntityNotFoundError } from '@/modules/domain/errors';

/**
 * DeleteTransactionUseCase
 *
 * Deletes a transaction. The linked settlement is cascade-deleted
 * (enforced at DB level via Prisma schema).
 */
export class DeleteTransactionUseCase {
  constructor(
    private readonly transactionRepo: ITransactionRepository,
    private readonly settlementRepo: ISettlementRepository,
  ) {}

  async execute(id: string): Promise<void> {
    const transaction = await this.transactionRepo.findById(id);
    if (!transaction) {
      throw new EntityNotFoundError('Transaction', id);
    }

    // Settlement is cascade-deleted at DB level, but we also
    // explicitly clean up for clarity and testability
    await this.settlementRepo.deleteByTransactionId(id);
    await this.transactionRepo.delete(id);
  }
}
