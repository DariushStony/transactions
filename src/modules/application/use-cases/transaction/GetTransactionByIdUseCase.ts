import { ITransactionRepository } from "@/modules/domain/repositories/ITransactionRepository";
import { TransactionMapper } from "../../mappers";
import { TransactionDTO } from "../../dtos";
import { EntityNotFoundError } from "@/modules/domain/errors";

export class GetTransactionByIdUseCase {
  constructor(private readonly transactionRepo: ITransactionRepository) {}

  async execute(id: string): Promise<TransactionDTO> {
    const transaction = await this.transactionRepo.findById(id);
    if (!transaction) {
      throw new EntityNotFoundError("Transaction", id);
    }
    return TransactionMapper.toDTO(transaction);
  }
}
