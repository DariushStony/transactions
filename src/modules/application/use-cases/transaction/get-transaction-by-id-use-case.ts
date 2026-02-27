import { type ITransactionRepository } from '@/modules/domain/repositories/i-transaction-repository';
import { TransactionMapper } from '../../mappers';
import { type TransactionDTO } from '../../dtos';
import { EntityNotFoundError } from '@/modules/domain/errors';

export class GetTransactionByIdUseCase {
  constructor(private readonly transactionRepo: ITransactionRepository) {}

  async execute(id: string): Promise<TransactionDTO> {
    const transaction = await this.transactionRepo.findById(id);
    if (!transaction) {
      throw new EntityNotFoundError('Transaction', id);
    }
    return TransactionMapper.toDTO(transaction);
  }
}
