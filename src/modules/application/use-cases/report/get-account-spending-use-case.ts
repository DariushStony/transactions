import { type ITransactionRepository } from '@/modules/domain/repositories/i-transaction-repository';
import { type IAccountRepository } from '@/modules/domain/repositories/i-account-repository';
import { DateRange } from '@/modules/domain/value-objects/date-range';
import { type AccountTotalDTO } from '../../dtos';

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
        accountName: account?.name ?? 'Unknown',
        total: item.total,
      });
    }

    return result;
  }
}
