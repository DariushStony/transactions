import { Category } from "../entities/Category";

/**
 * ICategoryRepository
 *
 * Contract for Category persistence.
 * Defined in Domain layer — implemented in Infrastructure.
 */
export interface ICategoryRepository {
  findById(id: string): Promise<Category | null>;
  findAll(): Promise<Category[]>;
  create(category: Category): Promise<void>;
  update(category: Category): Promise<void>;
  delete(id: string): Promise<void>;
  existsByName(name: string): Promise<boolean>;
}
