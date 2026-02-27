import { type ICategoryRepository } from '@/modules/domain/repositories/i-category-repository';
import { EntityNotFoundError } from '@/modules/domain/errors';

export class DeleteCategoryUseCase {
  constructor(private readonly categoryRepo: ICategoryRepository) {}

  async execute(id: string): Promise<void> {
    const category = await this.categoryRepo.findById(id);
    if (!category) {
      throw new EntityNotFoundError('Category', id);
    }
    await this.categoryRepo.delete(id);
  }
}
