import { PageHeader } from '@/components/layout/page-header';
import { PersonList } from './person-list';
import { container } from '@/lib/di/container';

export const dynamic = 'force-dynamic';

export default async function PersonsPage() {
  const persons = await container.getPersons.execute();

  return (
    <div>
      <PageHeader title="Persons" description="Manage family members" />
      <PersonList initialPersons={persons} />
    </div>
  );
}
