import { PageHeader } from "@/components/layout/PageHeader";
import { AccountList } from "./AccountList";
import { container } from "@/lib/di/container";

export const dynamic = "force-dynamic";

export default async function AccountsPage() {
  const [accounts, persons] = await Promise.all([
    container.getAccounts.execute(),
    container.getPersons.execute(),
  ]);

  return (
    <div>
      <PageHeader
        title="Accounts"
        description="Manage bank cards and financial accounts"
      />
      <AccountList initialAccounts={accounts} persons={persons} />
    </div>
  );
}
