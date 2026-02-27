"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { AccountDTO, PersonDTO } from "@/modules/application/dtos";
import {
  createAccount,
  updateAccount,
  deleteAccount,
} from "@/modules/presentation/actions/accountActions";

interface AccountListProps {
  initialAccounts: AccountDTO[];
  persons: PersonDTO[];
}

export function AccountList({ initialAccounts, persons }: AccountListProps) {
  const router = useRouter();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<AccountDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [selectedPersonIds, setSelectedPersonIds] = useState<string[]>([]);

  function togglePerson(personId: string) {
    setSelectedPersonIds((prev) =>
      prev.includes(personId)
        ? prev.filter((id) => id !== personId)
        : [...prev, personId],
    );
  }

  async function handleCreate(formData: FormData) {
    setLoading(true);
    setError(null);
    formData.set("personIds", JSON.stringify(selectedPersonIds));
    const result = await createAccount(formData);
    setLoading(false);

    if (result.success) {
      setIsCreateOpen(false);
      setSelectedPersonIds([]);
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  async function handleUpdate(formData: FormData) {
    setLoading(true);
    setError(null);
    formData.set("personIds", JSON.stringify(selectedPersonIds));
    const result = await updateAccount(formData);
    setLoading(false);

    if (result.success) {
      setEditingAccount(null);
      setSelectedPersonIds([]);
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this account?")) return;
    setLoading(true);
    const result = await deleteAccount(id);
    setLoading(false);

    if (result.success) {
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  function getPersonNames(personIds: string[]): string {
    return personIds
      .map((id) => persons.find((p) => p.id === id)?.name ?? "Unknown")
      .join(", ");
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button
          onClick={() => {
            setSelectedPersonIds([]);
            setIsCreateOpen(true);
          }}
        >
          + Add Account
        </Button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-danger">
          {error}
        </div>
      )}

      {initialAccounts.length === 0 ? (
        <EmptyState
          message="No accounts yet. Add your first bank card."
          action={
            <Button onClick={() => setIsCreateOpen(true)}>+ Add Account</Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {initialAccounts.map((account) => (
            <Card
              key={account.id}
              className="flex items-center justify-between"
            >
              <div>
                <h3 className="font-medium text-foreground">{account.name}</h3>
                <p className="text-sm text-muted">
                  {account.bankName} • {account.cardNumber}
                </p>
                <p className="text-xs text-muted mt-1">
                  Owners: {getPersonNames(account.personIds)}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setEditingAccount(account);
                    setSelectedPersonIds(account.personIds);
                    setError(null);
                  }}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(account.id)}
                  disabled={loading}
                >
                  Delete
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Modal */}
      <Modal
        isOpen={isCreateOpen}
        onClose={() => {
          setIsCreateOpen(false);
          setError(null);
        }}
        title="Add Account"
      >
        <form action={handleCreate} className="space-y-4">
          <Input
            name="name"
            label="Account Name"
            placeholder="e.g. Mom's Card"
            required
          />
          <Input
            name="cardNumber"
            label="Card Number"
            placeholder="e.g. 6037-xxxx-xxxx-xxxx"
            required
          />
          <Input
            name="bankName"
            label="Bank Name"
            placeholder="e.g. Melli"
            required
          />

          <div className="space-y-1">
            <label className="block text-sm font-medium text-foreground">
              Owners
            </label>
            <div className="space-y-2 border border-border rounded-lg p-3">
              {persons.length === 0 ? (
                <p className="text-sm text-muted">
                  No persons available. Create persons first.
                </p>
              ) : (
                persons.map((person) => (
                  <label
                    key={person.id}
                    className="flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedPersonIds.includes(person.id)}
                      onChange={() => togglePerson(person.id)}
                      className="rounded border-border"
                    />
                    {person.name}
                  </label>
                ))
              )}
            </div>
          </div>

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
        isOpen={!!editingAccount}
        onClose={() => {
          setEditingAccount(null);
          setError(null);
        }}
        title="Edit Account"
      >
        {editingAccount && (
          <form action={handleUpdate} className="space-y-4">
            <input type="hidden" name="id" value={editingAccount.id} />
            <Input
              name="name"
              label="Account Name"
              defaultValue={editingAccount.name}
              required
            />
            <Input
              name="cardNumber"
              label="Card Number"
              defaultValue={editingAccount.cardNumber}
              required
            />
            <Input
              name="bankName"
              label="Bank Name"
              defaultValue={editingAccount.bankName}
              required
            />

            <div className="space-y-1">
              <label className="block text-sm font-medium text-foreground">
                Owners
              </label>
              <div className="space-y-2 border border-border rounded-lg p-3">
                {persons.map((person) => (
                  <label
                    key={person.id}
                    className="flex items-center gap-2 text-sm cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedPersonIds.includes(person.id)}
                      onChange={() => togglePerson(person.id)}
                      className="rounded border-border"
                    />
                    {person.name}
                  </label>
                ))}
              </div>
            </div>

            {error && <p className="text-sm text-danger">{error}</p>}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditingAccount(null)}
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
