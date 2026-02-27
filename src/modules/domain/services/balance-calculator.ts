import { type AccountBalance } from '../repositories/i-settlement-repository';

/**
 * BalanceCalculator — Domain Service
 *
 * Computes net balances between account pairs from raw settlement data.
 * Pure computation — no side effects.
 */
export class BalanceCalculator {
  /**
   * Given raw unsettled balances (potentially with duplicates in both directions),
   * normalize to unique pairs with net direction.
   *
   * Input: [{from: A, to: B, net: 500}, {from: B, to: A, net: 200}]
   * Output: [{from: A, to: B, net: 300}]
   *
   * Positive net means fromAccount owes toAccount.
   */
  static computeNetBalances(balances: AccountBalance[]): AccountBalance[] {
    const pairMap = new Map<string, number>();

    for (const balance of balances) {
      // Canonical key: alphabetically sorted pair
      const [first, second] = [balance.fromAccountId, balance.toAccountId].sort();
      const key = `${first}::${second}`;

      const current = pairMap.get(key) ?? 0;

      // If fromAccount is the "first" in canonical order, add positive
      // Otherwise, subtract (reverse direction)
      if (balance.fromAccountId === first) {
        pairMap.set(key, current + balance.netAmount);
      } else {
        pairMap.set(key, current - balance.netAmount);
      }
    }

    const result: AccountBalance[] = [];

    for (const [key, net] of pairMap.entries()) {
      if (net === 0) {
        continue;
      }

      const parts = key.split('::');
      const first = parts[0] ?? '';
      const second = parts[1] ?? '';

      if (net > 0) {
        // "first" owes "second"
        result.push({
          fromAccountId: first,
          toAccountId: second,
          netAmount: net,
        });
      } else {
        // "second" owes "first"
        result.push({
          fromAccountId: second,
          toAccountId: first,
          netAmount: Math.abs(net),
        });
      }
    }

    return result;
  }
}
