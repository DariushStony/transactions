"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  SettlementDTO,
  AccountBalanceDTO,
  AccountDTO,
  PersonDTO,
  TransactionDTO,
} from "@/modules/application/dtos";
import {
  confirmSettlement,
  unconfirmSettlement,
} from "@/modules/presentation/actions/settlementActions";

interface SettlementListProps {
  initialSettlements: SettlementDTO[];
  unsettledBalances: AccountBalanceDTO[];
  accounts: AccountDTO[];
  persons: PersonDTO[];
  transactions: TransactionDTO[];
}

export function SettlementList({
  initialSettlements,
  unsettledBalances,
  accounts,
  persons,
  transactions,
}: SettlementListProps) {
  const router = useRouter();
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  function getAccountName(id: string): string {
    return accounts.find((a) => a.id === id)?.name ?? "Unknown";
  }

  function getAccountOwners(id: string): string {
    const account = accounts.find((a) => a.id === id);
    if (!account) return "";
    return account.personIds
      .map((pid) => persons.find((p) => p.id === pid)?.name ?? "")
      .filter(Boolean)
      .join(", ");
  }

  function getTransactionTitle(id: string): string {
    return transactions.find((t) => t.id === id)?.title ?? "Unknown";
  }

  function formatAmount(amount: number): string {
    return Math.abs(amount).toLocaleString() + " IRR";
  }

  async function handleConfirm(id: string) {
    setLoading(id);
    setError(null);
    const result = await confirmSettlement(id);
    setLoading(null);
    if (result.success) {
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  async function handleUnconfirm(id: string) {
    setLoading(id);
    setError(null);
    const result = await unconfirmSettlement(id);
    setLoading(null);
    if (result.success) {
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  const pendingSettlements = initialSettlements.filter((s) => !s.isConfirmed);
  const confirmedSettlements = initialSettlements.filter((s) => s.isConfirmed);

  return (
    <div className="space-y-8">
      {error && (
        <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-danger">
          {error}
        </div>
      )}

      {/* Net Balances Summary */}
      {unsettledBalances.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">
            Net Balances (Unsettled)
          </h2>
          <div className="grid gap-3 grid-cols-1 md:grid-cols-2">
            {unsettledBalances.map((b, i) => (
              <Card key={i}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted">
                      {getAccountName(b.fromAccountId)}
                      <span className="text-xs ml-1 text-muted">
                        ({getAccountOwners(b.fromAccountId)})
                      </span>
                    </p>
                    <p className="text-xs text-muted mt-0.5">owes</p>
                    <p className="text-sm text-muted">
                      {getAccountName(b.toAccountId)}
                      <span className="text-xs ml-1 text-muted">
                        ({getAccountOwners(b.toAccountId)})
                      </span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-danger">
                      {formatAmount(b.netAmount)}
                    </p>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Pending Settlements */}
      <section>
        <h2 className="text-lg font-semibold text-foreground mb-3">
          Pending Settlements ({pendingSettlements.length})
        </h2>
        {pendingSettlements.length === 0 ? (
          <EmptyState message="No pending settlements. All debts are settled!" />
        ) : (
          <div className="space-y-3">
            {pendingSettlements.map((s) => (
              <Card key={s.id}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted mb-1">
                      Transaction:{" "}
                      <strong className="text-foreground">
                        {getTransactionTitle(s.transactionId)}
                      </strong>
                    </p>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-foreground font-medium">
                        {getAccountName(s.fromAccountId)}
                      </span>
                      <span className="text-muted">→</span>
                      <span className="text-foreground font-medium">
                        {getAccountName(s.toAccountId)}
                      </span>
                    </div>
                    <p className="text-lg font-bold text-danger mt-1">
                      {formatAmount(s.amount)}
                    </p>
                    <p className="text-xs text-muted mt-1">
                      Created: {new Date(s.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => handleConfirm(s.id)}
                    disabled={loading === s.id}
                  >
                    {loading === s.id ? "Confirming..." : "Confirm Paid"}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Confirmed Settlements */}
      {confirmedSettlements.length > 0 && (
        <section>
          <h2 className="text-lg font-semibold text-foreground mb-3">
            Confirmed Settlements ({confirmedSettlements.length})
          </h2>
          <div className="space-y-3">
            {confirmedSettlements.map((s) => (
              <Card key={s.id}>
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-muted mb-1">
                      Transaction:{" "}
                      <strong className="text-foreground">
                        {getTransactionTitle(s.transactionId)}
                      </strong>
                    </p>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-foreground font-medium">
                        {getAccountName(s.fromAccountId)}
                      </span>
                      <span className="text-muted">→</span>
                      <span className="text-foreground font-medium">
                        {getAccountName(s.toAccountId)}
                      </span>
                    </div>
                    <p className="text-lg font-bold text-success mt-1">
                      {formatAmount(s.amount)} ✓
                    </p>
                    <p className="text-xs text-muted mt-1">
                      Confirmed:{" "}
                      {s.confirmedAt
                        ? new Date(s.confirmedAt).toLocaleDateString()
                        : "—"}
                    </p>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleUnconfirm(s.id)}
                    disabled={loading === s.id}
                  >
                    {loading === s.id ? "..." : "Undo"}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </section>
      )}

      {initialSettlements.length === 0 && unsettledBalances.length === 0 && (
        <EmptyState message="No settlements yet. Settlements are created automatically when someone pays from the wrong account." />
      )}
    </div>
  );
}
