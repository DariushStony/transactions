import { type ICategoryRepository } from '@/modules/domain/repositories/i-category-repository';
import { CategoryMapper } from '../../mappers';
import { type UpdateCategoryDTO, type CategoryDTO } from '../../dtos';
import { EntityNotFoundError } from '@/modules/domain/errors';

export class UpdateCategoryUseCase {
  constructor(private readonly categoryRepo: ICategoryRepository) {}

  async execute(dto: UpdateCategoryDTO): Promise<CategoryDTO> {
    const category = await this.categoryRepo.findById(dto.id);
    if (!category) {
      throw new EntityNotFoundError('Category', dto.id);
    }

    category.update({
      name: dto.name,
      color: dto.color,
      icon: dto.icon,
    });

    await this.categoryRepo.update(category);
    return CategoryMapper.toDTO(category);
  }
}
