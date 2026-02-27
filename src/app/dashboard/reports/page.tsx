import { PageHeader } from '@/components/layout/page-header';
import { ReportsDashboard } from './reports-dashboard';

export default function ReportsPage() {
  return (
    <div>
      <PageHeader
        title="Reports"
        description="Analyze spending patterns with charts and breakdowns"
      />
      <ReportsDashboard />
    </div>
  );
}
