import { type PrismaClient } from '@prisma/client';
import { Person } from '@/modules/domain/entities/person';
import { type IPersonRepository } from '@/modules/domain/repositories/i-person-repository';

/**
 * PrismaPersonRepository
 *
 * Infrastructure implementation of IPersonRepository.
 * Translates between Prisma models and domain entities.
 */
export class PrismaPersonRepository implements IPersonRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<Person | null> {
    const record = await this.prisma.person.findUnique({ where: { id } });
    if (!record) {
      return null;
    }
    return Person.reconstitute({
      id: record.id,
      name: record.name,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  async findAll(): Promise<Person[]> {
    const records = await this.prisma.person.findMany({
      orderBy: { name: 'asc' },
    });
    return records.map((r) =>
      Person.reconstitute({
        id: r.id,
        name: r.name,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }),
    );
  }

  async create(person: Person): Promise<void> {
    await this.prisma.person.create({
      data: {
        id: person.id.value,
        name: person.name,
      },
    });
  }

  async update(person: Person): Promise<void> {
    await this.prisma.person.update({
      where: { id: person.id.value },
      data: {
        name: person.name,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.person.delete({ where: { id } });
  }

  async existsByName(name: string): Promise<boolean> {
    const isDesktop = process.env.DESKTOP_MODE === 'true';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const nameFilter: any = isDesktop ? { equals: name } : { equals: name, mode: 'insensitive' };
    const count = await this.prisma.person.count({
      where: { name: nameFilter },
    });
    return count > 0;
  }
}
