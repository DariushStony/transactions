import { PageHeader } from "@/components/layout/PageHeader";
import { TransactionList } from "./TransactionList";
import { container } from "@/lib/di/container";

export const dynamic = "force-dynamic";

export default async function TransactionsPage() {
  const [transactions, categories, accounts] = await Promise.all([
    container.getTransactions.execute(),
    container.getCategories.execute(),
    container.getAccounts.execute(),
  ]);

  return (
    <div>
      <PageHeader
        title="Transactions"
        description="Record and manage spending"
      />
      <TransactionList
        initialTransactions={transactions}
        categories={categories}
        accounts={accounts}
      />
    </div>
  );
}
