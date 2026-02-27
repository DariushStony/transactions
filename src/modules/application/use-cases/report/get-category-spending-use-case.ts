import { type ITransactionRepository } from '@/modules/domain/repositories/i-transaction-repository';
import { type ICategoryRepository } from '@/modules/domain/repositories/i-category-repository';
import { DateRange } from '@/modules/domain/value-objects/date-range';
import { type CategoryTotalDTO } from '../../dtos';

export class GetCategorySpendingUseCase {
  constructor(
    private readonly transactionRepo: ITransactionRepository,
    private readonly categoryRepo: ICategoryRepository,
  ) {}

  async execute(year: number, month: number): Promise<CategoryTotalDTO[]> {
    const dateRange = DateRange.forMonth(year, month);
    const totals = await this.transactionRepo.getTotalByCategory(dateRange);

    // Enrich with category names and colors
    const result: CategoryTotalDTO[] = [];
    for (const item of totals) {
      const category = await this.categoryRepo.findById(item.categoryId);
      result.push({
        categoryId: item.categoryId,
        categoryName: category?.name ?? 'Unknown',
        categoryColor: category?.color ?? '#888888',
        total: item.total,
      });
    }

    return result;
  }
}
