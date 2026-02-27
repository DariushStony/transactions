import { type PrismaClient, Prisma } from '@prisma/client';
import { Settlement } from '@/modules/domain/entities/settlement';
import {
  type ISettlementRepository,
  type AccountBalance,
} from '@/modules/domain/repositories/i-settlement-repository';

/**
 * PrismaSettlementRepository
 *
 * Infrastructure implementation of ISettlementRepository.
 */
export class PrismaSettlementRepository implements ISettlementRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<Settlement | null> {
    const record = await this.prisma.settlement.findUnique({ where: { id } });
    if (!record) {
      return null;
    }
    return this.toDomain(record);
  }

  async findAll(): Promise<Settlement[]> {
    const records = await this.prisma.settlement.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return records.map((r) => this.toDomain(r));
  }

  async findByTransactionId(transactionId: string): Promise<Settlement | null> {
    const record = await this.prisma.settlement.findUnique({
      where: { transactionId },
    });
    if (!record) {
      return null;
    }
    return this.toDomain(record);
  }

  async findUnconfirmed(): Promise<Settlement[]> {
    const records = await this.prisma.settlement.findMany({
      where: { isConfirmed: false },
      orderBy: { createdAt: 'desc' },
    });
    return records.map((r) => this.toDomain(r));
  }

  async findByAccountId(accountId: string): Promise<Settlement[]> {
    const records = await this.prisma.settlement.findMany({
      where: {
        OR: [{ fromAccountId: accountId }, { toAccountId: accountId }],
      },
      orderBy: { createdAt: 'desc' },
    });
    return records.map((r) => this.toDomain(r));
  }

  async create(settlement: Settlement): Promise<void> {
    await this.prisma.settlement.create({
      data: {
        id: settlement.id.value,
        transactionId: settlement.transactionId.value,
        fromAccountId: settlement.fromAccountId.value,
        toAccountId: settlement.toAccountId.value,
        amount: new Prisma.Decimal(settlement.amount.amount),
        isConfirmed: settlement.isConfirmed,
        confirmedAt: settlement.confirmedAt,
      },
    });
  }

  async update(settlement: Settlement): Promise<void> {
    await this.prisma.settlement.update({
      where: { id: settlement.id.value },
      data: {
        amount: new Prisma.Decimal(settlement.amount.amount),
        isConfirmed: settlement.isConfirmed,
        confirmedAt: settlement.confirmedAt,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.settlement.delete({ where: { id } });
  }

  async deleteByTransactionId(transactionId: string): Promise<void> {
    await this.prisma.settlement.deleteMany({
      where: { transactionId },
    });
  }

  async getUnsettledBalances(): Promise<AccountBalance[]> {
    const results = await this.prisma.$queryRaw<
      {
        from_account_id: string;
        to_account_id: string;
        net_amount: Prisma.Decimal;
      }[]
    >`
      SELECT 
        from_account_id,
        to_account_id,
        SUM(amount) as net_amount
      FROM settlements
      WHERE is_confirmed = false
      GROUP BY from_account_id, to_account_id
    `;

    return results.map((r) => ({
      fromAccountId: r.from_account_id,
      toAccountId: r.to_account_id,
      netAmount: Number(r.net_amount),
    }));
  }

  // ─── Mapping ──────────────────────────────────────────────────

  private toDomain(record: {
    id: string;
    transactionId: string;
    fromAccountId: string;
    toAccountId: string;
    amount: Prisma.Decimal;
    isConfirmed: boolean;
    confirmedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
  }): Settlement {
    return Settlement.reconstitute({
      id: record.id,
      transactionId: record.transactionId,
      fromAccountId: record.fromAccountId,
      toAccountId: record.toAccountId,
      amount: record.amount.toNumber(),
      isConfirmed: record.isConfirmed,
      confirmedAt: record.confirmedAt,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }
}
