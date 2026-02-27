import { type ITransactionRepository } from '@/modules/domain/repositories/i-transaction-repository';
import { type ISettlementRepository } from '@/modules/domain/repositories/i-settlement-repository';
import { type SettlementEngine } from '@/modules/domain/services/settlement-engine';
import { Transaction } from '@/modules/domain/entities/transaction';
import { TransactionMapper } from '../../mappers';
import { type CreateTransactionDTO, type TransactionDTO } from '../../dtos';

/**
 * CreateTransactionUseCase
 *
 * Creates a transaction and automatically generates a settlement
 * if actualAccount != intendedAccount (domain invariant).
 */
export class CreateTransactionUseCase {
  constructor(
    private readonly transactionRepo: ITransactionRepository,
    private readonly settlementRepo: ISettlementRepository,
    private readonly settlementEngine: SettlementEngine,
  ) {}

  async execute(dto: CreateTransactionDTO): Promise<TransactionDTO> {
    const transaction = Transaction.create({
      title: dto.title,
      description: dto.description,
      amount: dto.amount,
      categoryId: dto.categoryId,
      actualAccountId: dto.actualAccountId,
      intendedAccountId: dto.intendedAccountId,
      transactionDate: new Date(dto.transactionDate),
    });

    await this.transactionRepo.create(transaction);

    // Settlement engine evaluates if a settlement is needed
    const settlement = this.settlementEngine.evaluate(transaction);
    if (settlement) {
      await this.settlementRepo.create(settlement);
    }

    return TransactionMapper.toDTO(transaction);
  }
}
