import { PageHeader } from "@/components/layout/PageHeader";
import { PersonList } from "./PersonList";
import { container } from "@/lib/di/container";

export const dynamic = "force-dynamic";

export default async function PersonsPage() {
  const persons = await container.getPersons.execute();

  return (
    <div>
      <PageHeader title="Persons" description="Manage family members" />
      <PersonList initialPersons={persons} />
    </div>
  );
}
