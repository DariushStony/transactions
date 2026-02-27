import { type ISettlementRepository } from '@/modules/domain/repositories/i-settlement-repository';
import { BalanceCalculator } from '@/modules/domain/services/balance-calculator';
import { type AccountBalanceDTO } from '../../dtos';

/**
 * GetUnsettledBalancesUseCase
 *
 * Computes net unsettled balances between all account pairs.
 * Uses BalanceCalculator domain service for normalization.
 */
export class GetUnsettledBalancesUseCase {
  constructor(private readonly settlementRepo: ISettlementRepository) {}

  async execute(): Promise<AccountBalanceDTO[]> {
    const rawBalances = await this.settlementRepo.getUnsettledBalances();
    const netBalances = BalanceCalculator.computeNetBalances(rawBalances);
    return netBalances.map((b) => ({
      fromAccountId: b.fromAccountId,
      toAccountId: b.toAccountId,
      netAmount: b.netAmount,
    }));
  }
}
