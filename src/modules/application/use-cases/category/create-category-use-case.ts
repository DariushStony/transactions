import { type ICategoryRepository } from '@/modules/domain/repositories/i-category-repository';
import { Category } from '@/modules/domain/entities/category';
import { CategoryMapper } from '../../mappers';
import { type CreateCategoryDTO, type CategoryDTO } from '../../dtos';
import { DuplicateEntityError } from '@/modules/domain/errors';

export class CreateCategoryUseCase {
  constructor(private readonly categoryRepo: ICategoryRepository) {}

  async execute(dto: CreateCategoryDTO): Promise<CategoryDTO> {
    const exists = await this.categoryRepo.existsByName(dto.name.trim());
    if (exists) {
      throw new DuplicateEntityError('Category', 'name', dto.name);
    }

    const category = Category.create({
      name: dto.name,
      color: dto.color,
      icon: dto.icon,
    });

    await this.categoryRepo.create(category);
    return CategoryMapper.toDTO(category);
  }
}
