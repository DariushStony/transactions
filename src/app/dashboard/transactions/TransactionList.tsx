"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { EmptyState } from "@/components/ui/EmptyState";
import {
  TransactionDTO,
  CategoryDTO,
  AccountDTO,
} from "@/modules/application/dtos";
import {
  createTransaction,
  updateTransaction,
  deleteTransaction,
} from "@/modules/presentation/actions/transactionActions";

interface TransactionListProps {
  initialTransactions: TransactionDTO[];
  categories: CategoryDTO[];
  accounts: AccountDTO[];
}

export function TransactionList({
  initialTransactions,
  categories,
  accounts,
}: TransactionListProps) {
  const router = useRouter();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<TransactionDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function getCategoryName(id: string): string {
    return categories.find((c) => c.id === id)?.name ?? "Unknown";
  }
  function getCategoryColor(id: string): string {
    return categories.find((c) => c.id === id)?.color ?? "#888";
  }
  function getAccountName(id: string): string {
    return accounts.find((a) => a.id === id)?.name ?? "Unknown";
  }

  function formatAmount(amount: number): string {
    return amount.toLocaleString() + " IRR";
  }

  async function handleCreate(formData: FormData) {
    setLoading(true);
    setError(null);
    const result = await createTransaction(formData);
    setLoading(false);

    if (result.success) {
      setIsCreateOpen(false);
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  async function handleUpdate(formData: FormData) {
    setLoading(true);
    setError(null);
    const result = await updateTransaction(formData);
    setLoading(false);

    if (result.success) {
      setEditingTx(null);
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure? This will also delete any linked settlement."))
      return;
    setLoading(true);
    const result = await deleteTransaction(id);
    setLoading(false);

    if (result.success) {
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  const categoryOptions = categories.map((c) => ({
    value: c.id,
    label: c.name,
  }));
  const accountOptions = accounts.map((a) => ({
    value: a.id,
    label: `${a.name} (${a.bankName})`,
  }));

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button onClick={() => setIsCreateOpen(true)}>+ Add Transaction</Button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-danger">
          {error}
        </div>
      )}

      {initialTransactions.length === 0 ? (
        <EmptyState
          message="No transactions yet. Record your first spending."
          action={
            <Button onClick={() => setIsCreateOpen(true)}>
              + Add Transaction
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {initialTransactions.map((tx) => {
            const isMismatch =
              tx.intendedAccountId &&
              tx.intendedAccountId !== tx.actualAccountId;

            return (
              <Card key={tx.id}>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-medium text-foreground">
                        {tx.title}
                      </h3>
                      <span
                        className="text-xs px-2 py-0.5 rounded-full text-white"
                        style={{
                          backgroundColor: getCategoryColor(tx.categoryId),
                        }}
                      >
                        {getCategoryName(tx.categoryId)}
                      </span>
                      {isMismatch && (
                        <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                          ⚠ Settlement
                        </span>
                      )}
                    </div>
                    {tx.description && (
                      <p className="text-sm text-muted mb-1">
                        {tx.description}
                      </p>
                    )}
                    <div className="flex flex-wrap gap-4 text-xs text-muted">
                      <span>
                        Amount:{" "}
                        <strong className="text-foreground">
                          {formatAmount(tx.amount)}
                        </strong>
                      </span>
                      <span>Paid by: {getAccountName(tx.actualAccountId)}</span>
                      {tx.intendedAccountId && (
                        <span>
                          Should be: {getAccountName(tx.intendedAccountId)}
                        </span>
                      )}
                      <span>
                        Date:{" "}
                        {new Date(tx.transactionDate).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setEditingTx(tx);
                        setError(null);
                      }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleDelete(tx.id)}
                      disabled={loading}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setError(null);
        }}
        title="Add Transaction"
      >
        <form action={handleCreate} className="space-y-4">
          <Input
            name="title"
            label="Title"
            placeholder="e.g. Grocery shopping"
            required
          />
          <Input
            name="description"
            label="Description"
            placeholder="Optional details"
          />
          <Input
            name="amount"
            label="Amount (IRR)"
            type="number"
            min="1"
            placeholder="e.g. 500000"
            required
          />
          <Select
            name="categoryId"
            label="Category"
            options={categoryOptions}
            placeholder="Select category"
            required
          />
          <Select
            name="actualAccountId"
            label="Actual Account (paid with)"
            options={accountOptions}
            placeholder="Select account"
            required
          />
          <Select
            name="intendedAccountId"
            label="Intended Account (should have paid)"
            options={accountOptions}
            placeholder="Same as actual (no settlement)"
          />
          <Input
            name="transactionDate"
            label="Transaction Date"
            type="date"
            required
          />
          {error && <p className="text-sm text-danger">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsCreateOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Creating..." : "Create"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit Modal */}
      <Modal
        isOpen={!!editingTx}
        onClose={() => {
          setEditingTx(null);
          setError(null);
        }}
        title="Edit Transaction"
      >
        {editingTx && (
          <form action={handleUpdate} className="space-y-4">
            <input type="hidden" name="id" value={editingTx.id} />
            <Input
              name="title"
              label="Title"
              defaultValue={editingTx.title}
              required
            />
            <Input
              name="description"
              label="Description"
              defaultValue={editingTx.description}
            />
            <Input
              name="amount"
              label="Amount (IRR)"
              type="number"
              min="1"
              defaultValue={editingTx.amount}
              required
            />
            <Select
              name="categoryId"
              label="Category"
              options={categoryOptions}
              defaultValue={editingTx.categoryId}
              required
            />
            <Select
              name="actualAccountId"
              label="Actual Account"
              options={accountOptions}
              defaultValue={editingTx.actualAccountId}
              required
            />
            <Select
              name="intendedAccountId"
              label="Intended Account"
              options={accountOptions}
              defaultValue={editingTx.intendedAccountId ?? ""}
              placeholder="Same as actual (no settlement)"
            />
            <Input
              name="transactionDate"
              label="Transaction Date"
              type="date"
              defaultValue={editingTx.transactionDate.split("T")[0]}
              required
            />
            {error && <p className="text-sm text-danger">{error}</p>}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditingTx(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save"}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
