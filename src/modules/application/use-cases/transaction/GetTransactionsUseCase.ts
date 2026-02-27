import { ITransactionRepository } from "@/modules/domain/repositories/ITransactionRepository";
import { TransactionMapper } from "../../mappers";
import { TransactionDTO } from "../../dtos";

export class GetTransactionsUseCase {
  constructor(private readonly transactionRepo: ITransactionRepository) {}

  async execute(): Promise<TransactionDTO[]> {
    const transactions = await this.transactionRepo.findAll();
    return transactions.map(TransactionMapper.toDTO);
  }
}
