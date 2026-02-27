import { type ITransactionRepository } from '@/modules/domain/repositories/i-transaction-repository';
import { type MonthlyTotalDTO } from '../../dtos';

export class GetMonthlySpendingUseCase {
  constructor(private readonly transactionRepo: ITransactionRepository) {}

  async execute(year: number): Promise<MonthlyTotalDTO[]> {
    const totals = await this.transactionRepo.getMonthlyTotals(year);

    // Fill in missing months with zero
    const monthMap = new Map(totals.map((t) => [t.month, t.total]));
    const result: MonthlyTotalDTO[] = [];
    for (let m = 1; m <= 12; m++) {
      result.push({ month: m, total: monthMap.get(m) ?? 0 });
    }
    return result;
  }
}
