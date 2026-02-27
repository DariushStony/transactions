import { PageHeader } from "@/components/layout/PageHeader";
import { container } from "@/lib/di/container";
import { SettlementList } from "./SettlementList";

export const dynamic = "force-dynamic";

export default async function SettlementsPage() {
  const [settlements, balances, accounts, persons, transactions] =
    await Promise.all([
      container.getSettlements.execute(),
      container.getUnsettledBalances.execute(),
      container.getAccounts.execute(),
      container.getPersons.execute(),
      container.getTransactions.execute(),
    ]);

  return (
    <div>
      <PageHeader
        title="Settlements"
        description="View and manage financial settlements between accounts"
      />
      <SettlementList
        initialSettlements={settlements}
        unsettledBalances={balances}
        accounts={accounts}
        persons={persons}
        transactions={transactions}
      />
    </div>
  );
}
