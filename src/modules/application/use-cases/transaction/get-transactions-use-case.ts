import { type ITransactionRepository } from '@/modules/domain/repositories/i-transaction-repository';
import { TransactionMapper } from '../../mappers';
import { type TransactionDTO } from '../../dtos';

export class GetTransactionsUseCase {
  constructor(private readonly transactionRepo: ITransactionRepository) {}

  async execute(): Promise<TransactionDTO[]> {
    const transactions = await this.transactionRepo.findAll();
    return transactions.map(TransactionMapper.toDTO);
  }
}
