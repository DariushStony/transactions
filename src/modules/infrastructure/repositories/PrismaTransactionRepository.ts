import { PrismaClient, Prisma } from "@prisma/client";
import { Transaction } from "@/modules/domain/entities/Transaction";
import { ITransactionRepository } from "@/modules/domain/repositories/ITransactionRepository";
import { DateRange } from "@/modules/domain/value-objects/DateRange";

/**
 * PrismaTransactionRepository
 *
 * Infrastructure implementation of ITransactionRepository.
 */
export class PrismaTransactionRepository implements ITransactionRepository {
  constructor(private readonly prisma: PrismaClient) {}

  async findById(id: string): Promise<Transaction | null> {
    const record = await this.prisma.transaction.findUnique({ where: { id } });
    if (!record) return null;
    return this.toDomain(record);
  }

  async findAll(): Promise<Transaction[]> {
    const records = await this.prisma.transaction.findMany({
      orderBy: { transactionDate: "desc" },
    });
    return records.map((r) => this.toDomain(r));
  }

  async findByDateRange(dateRange: DateRange): Promise<Transaction[]> {
    const records = await this.prisma.transaction.findMany({
      where: {
        transactionDate: {
          gte: dateRange.start,
          lte: dateRange.end,
        },
      },
      orderBy: { transactionDate: "desc" },
    });
    return records.map((r) => this.toDomain(r));
  }

  async findByAccountId(accountId: string): Promise<Transaction[]> {
    const records = await this.prisma.transaction.findMany({
      where: {
        OR: [{ actualAccountId: accountId }, { intendedAccountId: accountId }],
      },
      orderBy: { transactionDate: "desc" },
    });
    return records.map((r) => this.toDomain(r));
  }

  async findByCategoryId(categoryId: string): Promise<Transaction[]> {
    const records = await this.prisma.transaction.findMany({
      where: { categoryId },
      orderBy: { transactionDate: "desc" },
    });
    return records.map((r) => this.toDomain(r));
  }

  async create(transaction: Transaction): Promise<void> {
    await this.prisma.transaction.create({
      data: {
        id: transaction.id.value,
        title: transaction.title,
        description: transaction.description,
        amount: new Prisma.Decimal(transaction.amount.amount),
        categoryId: transaction.categoryId.value,
        actualAccountId: transaction.actualAccountId.value,
        intendedAccountId: transaction.intendedAccountId?.value ?? null,
        transactionDate: transaction.transactionDate,
      },
    });
  }

  async update(transaction: Transaction): Promise<void> {
    await this.prisma.transaction.update({
      where: { id: transaction.id.value },
      data: {
        title: transaction.title,
        description: transaction.description,
        amount: new Prisma.Decimal(transaction.amount.amount),
        categoryId: transaction.categoryId.value,
        actualAccountId: transaction.actualAccountId.value,
        intendedAccountId: transaction.intendedAccountId?.value ?? null,
        transactionDate: transaction.transactionDate,
      },
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.transaction.delete({ where: { id } });
  }

  // ─── Reporting Queries ────────────────────────────────────────

  async getTotalByDateRange(dateRange: DateRange): Promise<number> {
    const result = await this.prisma.transaction.aggregate({
      where: {
        transactionDate: {
          gte: dateRange.start,
          lte: dateRange.end,
        },
      },
      _sum: { amount: true },
    });
    return result._sum.amount?.toNumber() ?? 0;
  }

  async getTotalByCategory(
    dateRange: DateRange,
  ): Promise<{ categoryId: string; total: number }[]> {
    const results = await this.prisma.transaction.groupBy({
      by: ["categoryId"],
      where: {
        transactionDate: {
          gte: dateRange.start,
          lte: dateRange.end,
        },
      },
      _sum: { amount: true },
      orderBy: { _sum: { amount: "desc" } },
    });
    return results.map((r) => ({
      categoryId: r.categoryId,
      total: r._sum.amount?.toNumber() ?? 0,
    }));
  }

  async getTotalByAccount(
    dateRange: DateRange,
  ): Promise<{ accountId: string; total: number }[]> {
    const results = await this.prisma.transaction.groupBy({
      by: ["actualAccountId"],
      where: {
        transactionDate: {
          gte: dateRange.start,
          lte: dateRange.end,
        },
      },
      _sum: { amount: true },
      orderBy: { _sum: { amount: "desc" } },
    });
    return results.map((r) => ({
      accountId: r.actualAccountId,
      total: r._sum.amount?.toNumber() ?? 0,
    }));
  }

  async getMonthlyTotals(
    year: number,
  ): Promise<{ month: number; total: number }[]> {
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31, 23, 59, 59, 999);

    const results = await this.prisma.$queryRaw<
      { month: number; total: Prisma.Decimal }[]
    >`
      SELECT 
        EXTRACT(MONTH FROM transaction_date)::int as month,
        SUM(amount) as total
      FROM transactions
      WHERE transaction_date >= ${startDate}
        AND transaction_date <= ${endDate}
      GROUP BY EXTRACT(MONTH FROM transaction_date)
      ORDER BY month
    `;

    return results.map((r) => ({
      month: r.month,
      total: Number(r.total),
    }));
  }

  // ─── Mapping ──────────────────────────────────────────────────

  private toDomain(record: {
    id: string;
    title: string;
    description: string;
    amount: Prisma.Decimal;
    categoryId: string;
    actualAccountId: string;
    intendedAccountId: string | null;
    transactionDate: Date;
    createdAt: Date;
    updatedAt: Date;
  }): Transaction {
    return Transaction.reconstitute({
      id: record.id,
      title: record.title,
      description: record.description,
      amount: record.amount.toNumber(),
      categoryId: record.categoryId,
      actualAccountId: record.actualAccountId,
      intendedAccountId: record.intendedAccountId,
      transactionDate: record.transactionDate,
      createdAt: record.createdAt,
      updatedAt: record.updatedAt,
    });
  }
}
