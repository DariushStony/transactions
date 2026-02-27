"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { PersonDTO } from "@/modules/application/dtos";
import {
  createPerson,
  updatePerson,
  deletePerson,
} from "@/modules/presentation/actions/personActions";

interface PersonListProps {
  initialPersons: PersonDTO[];
}

export function PersonList({ initialPersons }: PersonListProps) {
  const router = useRouter();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState<PersonDTO | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleCreate(formData: FormData) {
    setLoading(true);
    setError(null);
    const result = await createPerson(formData);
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
    const result = await updatePerson(formData);
    setLoading(false);

    if (result.success) {
      setEditingPerson(null);
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this person?")) return;
    setLoading(true);
    const result = await deletePerson(id);
    setLoading(false);

    if (result.success) {
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  return (
    <div>
      <div className="flex justify-end mb-4">
        <Button onClick={() => setIsCreateOpen(true)}>+ Add Person</Button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-danger">
          {error}
        </div>
      )}

      {initialPersons.length === 0 ? (
        <EmptyState
          message="No persons yet. Add your first family member."
          action={
            <Button onClick={() => setIsCreateOpen(true)}>+ Add Person</Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {initialPersons.map((person) => (
            <Card key={person.id} className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-foreground">{person.name}</h3>
                <p className="text-xs text-muted">
                  Created: {new Date(person.createdAt).toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setEditingPerson(person);
                    setError(null);
                  }}
                >
                  Edit
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleDelete(person.id)}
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
        title="Add Person"
      >
        <form action={handleCreate} className="space-y-4">
          <Input
            name="name"
            label="Name"
            placeholder="Enter person name"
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
        isOpen={!!editingPerson}
        onClose={() => {
          setEditingPerson(null);
          setError(null);
        }}
        title="Edit Person"
      >
        {editingPerson && (
          <form action={handleUpdate} className="space-y-4">
            <input type="hidden" name="id" value={editingPerson.id} />
            <Input
              name="name"
              label="Name"
              defaultValue={editingPerson.name}
              required
            />
            {error && <p className="text-sm text-danger">{error}</p>}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditingPerson(null)}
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
