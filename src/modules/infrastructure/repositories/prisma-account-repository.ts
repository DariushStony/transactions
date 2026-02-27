import { type PrismaClient } from '@prisma/client';
import { Account } from '@/modules/domain/entities/account';
import { type IAccountRepository } from '@/modules/domain/repositories/i-account-repository';

/**
 * PrismaAccountRepository
 *
 * Infrastructure implementation of IAccountRepository.
 */
export class PrismaAccountRepository implements IAccountRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<Account | null> {
    const record = await this.prisma.account.findUnique({ where: { id } });
    if (!record) {
      return null;
    }
    return Account.reconstitute({
      id: record.id,
      name: record.name,
      cardNumber: record.cardNumber,
      bankName: record.bankName,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }

  async findAll(): Promise<Account[]> {
    const records = await this.prisma.account.findMany({
      orderBy: { name: 'asc' },
    });
    return records.map((r) =>
      Account.reconstitute({
        id: r.id,
        name: r.name,
        cardNumber: r.cardNumber,
        bankName: r.bankName,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }),
    );
  }

  async findByPersonId(personId: string): Promise<Account[]> {
    const records = await this.prisma.account.findMany({
      where: {
        persons: {
          some: { personId },
        },
      },
      orderBy: { name: 'asc' },
    });
    return records.map((r) =>
      Account.reconstitute({
        id: r.id,
        name: r.name,
        cardNumber: r.cardNumber,
        bankName: r.bankName,
        createdAt: r.createdAt,
        updatedAt: r.updatedAt,
      }),
    );
  }

  async create(account: Account, personIds: string[]): Promise<void> {
    await this.prisma.account.create({
      data: {
        id: account.id.value,
        name: account.name,
        cardNumber: account.cardNumber,
        bankName: account.bankName,
        persons: {
          create: personIds.map((personId) => ({
            personId,
          })),
        },
      },
    });
  }

  async update(account: Account, personIds?: string[]): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      await tx.account.update({
        where: { id: account.id.value },
        data: {
          name: account.name,
          cardNumber: account.cardNumber,
          bankName: account.bankName,
        },
      });

      if (personIds !== undefined) {
        // Replace all person associations
        await tx.personOnAccount.deleteMany({
          where: { accountId: account.id.value },
        });
        await tx.personOnAccount.createMany({
          data: personIds.map((personId) => ({
            personId,
            accountId: account.id.value,
          })),
        });
      }
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.account.delete({ where: { id } });
  }

  async getPersonIds(accountId: string): Promise<string[]> {
    const records = await this.prisma.personOnAccount.findMany({
      where: { accountId },
      select: { personId: true },
    });
    return records.map((r) => r.personId);
  }
}
