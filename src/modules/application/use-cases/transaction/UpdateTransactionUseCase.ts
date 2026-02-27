import { ITransactionRepository } from "@/modules/domain/repositories/ITransactionRepository";
import { ISettlementRepository } from "@/modules/domain/repositories/ISettlementRepository";
import { SettlementEngine } from "@/modules/domain/services/SettlementEngine";
import { TransactionMapper } from "../../mappers";
import { UpdateTransactionDTO, TransactionDTO } from "../../dtos";
import { EntityNotFoundError } from "@/modules/domain/errors";

/**
 * UpdateTransactionUseCase
 *
 * Updates a transaction and re-evaluates the settlement.
 * The settlement engine decides whether to create, update, or delete
 * the associated settlement.
 */
export class UpdateTransactionUseCase {
  constructor(
    private readonly transactionRepo: ITransactionRepository,
    private readonly settlementRepo: ISettlementRepository,
    private readonly settlementEngine: SettlementEngine,
  ) {}

  async execute(dto: UpdateTransactionDTO): Promise<TransactionDTO> {
    const transaction = await this.transactionRepo.findById(dto.id);
    if (!transaction) {
      throw new EntityNotFoundError("Transaction", dto.id);
    }

    transaction.update({
      title: dto.title,
      description: dto.description,
      amount: dto.amount,
      categoryId: dto.categoryId,
      actualAccountId: dto.actualAccountId,
      intendedAccountId: dto.intendedAccountId,
      transactionDate: dto.transactionDate
        ? new Date(dto.transactionDate)
        : undefined,
    });

    await this.transactionRepo.update(transaction);

    // Re-evaluate settlement
    const existingSettlement = await this.settlementRepo.findByTransactionId(
      dto.id,
    );
    const result = this.settlementEngine.reevaluate(
      transaction,
      existingSettlement,
    );

    switch (result.action) {
      case "create":
        await this.settlementRepo.create(result.settlement);
        break;
      case "update":
        await this.settlementRepo.update(result.settlement);
        break;
      case "delete":
        await this.settlementRepo.deleteByTransactionId(dto.id);
        break;
    }

    return TransactionMapper.toDTO(transaction);
  }
}
