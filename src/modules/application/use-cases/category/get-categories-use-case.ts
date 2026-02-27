import { type ICategoryRepository } from '@/modules/domain/repositories/i-category-repository';
import { CategoryMapper } from '../../mappers';
import { type CategoryDTO } from '../../dtos';

export class GetCategoriesUseCase {
  constructor(private readonly categoryRepo: ICategoryRepository) {}

  async execute(): Promise<CategoryDTO[]> {
    const categories = await this.categoryRepo.findAll();
    return categories.map(CategoryMapper.toDTO);
  }
}
