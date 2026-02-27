import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/Card";
import Link from "next/link";

export const dynamic = "force-dynamic";

const quickLinks = [
  {
    href: "/dashboard/persons",
    title: "Persons",
    description: "Manage family members",
    icon: "👥",
  },
  {
    href: "/dashboard/accounts",
    title: "Accounts",
    description: "Manage bank cards",
    icon: "💳",
  },
  {
    href: "/dashboard/categories",
    title: "Categories",
    description: "Transaction categories",
    icon: "🏷️",
  },
  {
    href: "/dashboard/transactions",
    title: "Transactions",
    description: "Record spending",
    icon: "📝",
  },
  {
    href: "/dashboard/settlements",
    title: "Settlements",
    description: "Track & confirm debts",
    icon: "⚖️",
  },
  {
    href: "/dashboard/reports",
    title: "Reports",
    description: "Charts & analytics",
    icon: "📊",
  },
];

export default function DashboardPage() {
  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Family Financial Settlement System"
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {quickLinks.map((link) => (
          <Link key={link.href} href={link.href}>
            <Card className="hover:shadow-md transition-shadow cursor-pointer">
              <div className="flex items-center gap-3">
                <span className="text-3xl">{link.icon}</span>
                <div>
                  <h3 className="font-semibold text-foreground">
                    {link.title}
                  </h3>
                  <p className="text-sm text-muted">{link.description}</p>
                </div>
              </div>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
