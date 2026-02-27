"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { logout } from "@/modules/presentation/actions/authActions";

const navItems = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/dashboard/persons", label: "Persons" },
  { href: "/dashboard/accounts", label: "Accounts" },
  { href: "/dashboard/categories", label: "Categories" },
  { href: "/dashboard/transactions", label: "Transactions" },
  { href: "/dashboard/settlements", label: "Settlements" },
  { href: "/dashboard/reports", label: "Reports" },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push("/login");
    router.refresh();
  }

  return (
    <aside className="w-64 bg-card border-r border-border min-h-screen p-4 flex flex-col">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-primary">💰 Family Finance</h1>
        <p className="text-sm text-muted mt-1">Settlement System</p>
      </div>

      <nav className="flex-1 space-y-1">
        {navItems.map((item) => {
          const isActive =
            pathname === item.href ||
            (item.href !== "/dashboard" && pathname.startsWith(item.href));

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? "bg-primary text-white"
                  : "text-foreground hover:bg-gray-100"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="pt-4 border-t border-border">
        <button
          onClick={handleLogout}
          className="block w-full text-left px-3 py-2 text-sm text-muted hover:text-foreground transition-colors cursor-pointer"
        >
          Sign Out
        </button>
      </div>
    </aside>
  );
}
