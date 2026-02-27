import { PageHeader } from "@/components/layout/PageHeader";
import { ReportsDashboard } from "./ReportsDashboard";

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
