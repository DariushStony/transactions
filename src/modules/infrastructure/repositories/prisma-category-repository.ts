import { type PrismaClient } from '@prisma/client';
import { Category } from '@/modules/domain/entities/category';
import { type ICategoryRepository } from '@/modules/domain/repositories/i-category-repository';

/**
 * PrismaCategoryRepository
 *
 * Infrastructure implementation of ICategoryRepository.
 */
export class PrismaCategoryRepository implements ICategoryRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<Category | null> {
    const record = await this.prisma.category.findUnique({ where: { id } });
    if (!record) {
      return null;
    }
    return Category.reconstitute({
      id: record.id,
      name: record.name,
      color: record.color,
      icon: record.icon,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  async findAll(): Promise<Category[]> {
    const records = await this.prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
    return records.map((r) =>
      Category.reconstitute({
        id: r.id,
        name: r.name,
        color: r.color,
        icon: r.icon,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }),
    );
  }

  async create(category: Category): Promise<void> {
    await this.prisma.category.create({
      data: {
        id: category.id.value,
        name: category.name,
        color: category.color,
        icon: category.icon,
      },
    });
  }

  async update(category: Category): Promise<void> {
    await this.prisma.category.update({
      where: { id: category.id.value },
      data: {
        name: category.name,
        color: category.color,
        icon: category.icon,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.category.delete({ where: { id } });
  }

  async existsByName(name: string): Promise<boolean> {
    const isDesktop = process.env.DESKTOP_MODE === 'true';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const nameFilter: any = isDesktop ? { equals: name } : { equals: name, mode: 'insensitive' };
    const count = await this.prisma.category.count({
      where: { name: nameFilter },
    });
    return count > 0;
  }
}
