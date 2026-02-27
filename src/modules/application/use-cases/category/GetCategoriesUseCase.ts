import { ICategoryRepository } from "@/modules/domain/repositories/ICategoryRepository";
import { CategoryMapper } from "../../mappers";
import { CategoryDTO } from "../../dtos";

export class GetCategoriesUseCase {
  constructor(private readonly categoryRepo: ICategoryRepository) {}

  async execute(): Promise<CategoryDTO[]> {
    const categories = await this.categoryRepo.findAll();
    return categories.map(CategoryMapper.toDTO);
  }
}
