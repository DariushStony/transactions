import { ITransactionRepository } from "@/modules/domain/repositories/ITransactionRepository";
import { IAccountRepository } from "@/modules/domain/repositories/IAccountRepository";
import { DateRange } from "@/modules/domain/value-objects/DateRange";
import { AccountTotalDTO } from "../../dtos";

export class GetAccountSpendingUseCase {
  constructor(
    private readonly transactionRepo: ITransactionRepository,
    private readonly accountRepo: IAccountRepository,
  ) {}

  async execute(year: number, month: number): Promise<AccountTotalDTO[]> {
    const dateRange = DateRange.forMonth(year, month);
    const totals = await this.transactionRepo.getTotalByAccount(dateRange);

    const result: AccountTotalDTO[] = [];
    for (const item of totals) {
      const account = await this.accountRepo.findById(item.accountId);
      result.push({
        accountId: item.accountId,
        accountName: account?.name ?? "Unknown",
        total: item.total,
      });
    }

    return result;
  }
}
