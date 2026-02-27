"use client";

import { useState, useEffect, useCallback } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  MonthlyTotalDTO,
  CategoryTotalDTO,
  AccountTotalDTO,
} from "@/modules/application/dtos";
import {
  getMonthlySpending,
  getCategorySpending,
  getAccountSpending,
} from "@/modules/presentation/actions/reportActions";

const MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const ACCOUNT_COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#ec4899",
  "#06b6d4",
  "#84cc16",
];

export function ReportsDashboard() {
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth() + 1;

  const [year, setYear] = useState(currentYear);
  const [month, setMonth] = useState(currentMonth);

  const [monthlyData, setMonthlyData] = useState<MonthlyTotalDTO[]>([]);
  const [categoryData, setCategoryData] = useState<CategoryTotalDTO[]>([]);
  const [accountData, setAccountData] = useState<AccountTotalDTO[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [monthlyRes, categoryRes, accountRes] = await Promise.all([
      getMonthlySpending(year),
      getCategorySpending(year, month),
      getAccountSpending(year, month),
    ]);

    if (monthlyRes.success) setMonthlyData(monthlyRes.data);
    if (categoryRes.success) setCategoryData(categoryRes.data);
    if (accountRes.success) setAccountData(accountRes.data);
    setLoading(false);
  }, [year, month]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const monthlyChartData = monthlyData.map((d) => ({
    name: MONTH_NAMES[d.month - 1],
    amount: d.total,
  }));

  const categoryChartData = categoryData.map((d) => ({
    name: d.categoryName,
    value: d.total,
    color: d.categoryColor,
  }));

  const accountChartData = accountData.map((d, i) => ({
    name: d.accountName,
    value: d.total,
    color: ACCOUNT_COLORS[i % ACCOUNT_COLORS.length],
  }));

  const totalMonthly = categoryData.reduce((sum, d) => sum + d.total, 0);

  const yearOptions = Array.from({ length: 5 }, (_, i) => currentYear - i);

  function formatAmount(amount: number): string {
    if (amount >= 1_000_000) return (amount / 1_000_000).toFixed(1) + "M";
    if (amount >= 1_000) return (amount / 1_000).toFixed(0) + "K";
    return amount.toString();
  }

  return (
    <div className="space-y-6">
      {/* Controls */}
      <Card>
        <div className="flex flex-wrap items-center gap-4">
          <div>
            <label className="text-sm text-muted block mb-1">Year</label>
            <div className="flex gap-1">
              {yearOptions.map((y) => (
                <Button
                  key={y}
                  size="sm"
                  variant={y === year ? "primary" : "secondary"}
                  onClick={() => setYear(y)}
                >
                  {y}
                </Button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-sm text-muted block mb-1">
              Month (for breakdowns)
            </label>
            <div className="flex flex-wrap gap-1">
              {MONTH_NAMES.map((m, i) => (
                <Button
                  key={i}
                  size="sm"
                  variant={i + 1 === month ? "primary" : "secondary"}
                  onClick={() => setMonth(i + 1)}
                >
                  {m}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="text-center text-muted py-12">Loading reports...</div>
      ) : (
        <>
          {/* Monthly Spending Bar Chart */}
          <Card>
            <h2 className="text-lg font-semibold text-foreground mb-4">
              Monthly Spending — {year}
            </h2>
            {monthlyChartData.every((d) => d.amount === 0) ? (
              <EmptyState message="No spending data for this year" />
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={monthlyChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={formatAmount} />
                  <Tooltip
                    formatter={(value) => [
                      Number(value).toLocaleString() + " IRR",
                      "Amount",
                    ]}
                  />
                  <Bar
                    dataKey="amount"
                    fill="var(--color-primary)"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </Card>

          {/* Bottom row: Category Pie + Account Breakdown */}
          <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
            {/* Category Pie Chart */}
            <Card>
              <h2 className="text-lg font-semibold text-foreground mb-2">
                Category Breakdown — {MONTH_NAMES[month - 1]} {year}
              </h2>
              {totalMonthly === 0 && (
                <p className="text-sm text-muted mb-2">Total: 0 IRR</p>
              )}
              {categoryChartData.length === 0 ||
              categoryChartData.every((d) => d.value === 0) ? (
                <EmptyState message="No data for this month" />
              ) : (
                <>
                  <p className="text-sm text-muted mb-4">
                    Total: {totalMonthly.toLocaleString()} IRR
                  </p>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={categoryChartData}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        dataKey="value"
                        nameKey="name"
                        label={({ name, percent }) =>
                          `${name} ${((percent ?? 0) * 100).toFixed(0)}%`
                        }
                        labelLine
                      >
                        {categoryChartData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => [
                          Number(value).toLocaleString() + " IRR",
                        ]}
                      />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                </>
              )}
            </Card>

            {/* Account Spending */}
            <Card>
              <h2 className="text-lg font-semibold text-foreground mb-2">
                Account Spending — {MONTH_NAMES[month - 1]} {year}
              </h2>
              {accountChartData.length === 0 ||
              accountChartData.every((d) => d.value === 0) ? (
                <EmptyState message="No data for this month" />
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart
                      data={accountChartData}
                      layout="vertical"
                      margin={{ left: 60 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis
                        type="number"
                        tick={{ fontSize: 12 }}
                        tickFormatter={formatAmount}
                      />
                      <YAxis
                        dataKey="name"
                        type="category"
                        tick={{ fontSize: 12 }}
                        width={80}
                      />
                      <Tooltip
                        formatter={(value) => [
                          Number(value).toLocaleString() + " IRR",
                          "Amount",
                        ]}
                      />
                      <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                        {accountChartData.map((entry, index) => (
                          <Cell key={index} fill={entry.color} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>

                  {/* Tabular breakdown */}
                  <div className="mt-4 space-y-2">
                    {accountChartData.map((a) => (
                      <div
                        key={a.name}
                        className="flex items-center justify-between text-sm"
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="w-3 h-3 rounded-full"
                            style={{ backgroundColor: a.color }}
                          />
                          <span>{a.name}</span>
                        </div>
                        <span className="font-medium">
                          {a.value.toLocaleString()} IRR
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
