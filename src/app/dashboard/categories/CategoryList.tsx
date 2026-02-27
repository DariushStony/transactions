"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Modal } from "@/components/ui/Modal";
import { Input } from "@/components/ui/Input";
import { EmptyState } from "@/components/ui/EmptyState";
import { CategoryDTO } from "@/modules/application/dtos";
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/modules/presentation/actions/categoryActions";

interface CategoryListProps {
  initialCategories: CategoryDTO[];
}

export function CategoryList({ initialCategories }: CategoryListProps) {
  const router = useRouter();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryDTO | null>(
    null,
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleCreate(formData: FormData) {
    setLoading(true);
    setError(null);
    const result = await createCategory(formData);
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
    const result = await updateCategory(formData);
    setLoading(false);

    if (result.success) {
      setEditingCategory(null);
      router.refresh();
    } else {
      setError(result.error);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Are you sure you want to delete this category?")) return;
    setLoading(true);
    const result = await deleteCategory(id);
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
        <Button onClick={() => setIsCreateOpen(true)}>+ Add Category</Button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-danger">
          {error}
        </div>
      )}

      {initialCategories.length === 0 ? (
        <EmptyState
          message="No categories yet. Create your first category."
          action={
            <Button onClick={() => setIsCreateOpen(true)}>
              + Add Category
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {initialCategories.map((category) => (
            <Card key={category.id}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: category.color }}
                  />
                  <div>
                    <h3 className="font-medium text-foreground">
                      {category.name}
                    </h3>
                    {category.icon && (
                      <p className="text-xs text-muted">{category.icon}</p>
                    )}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setEditingCategory(category);
                      setError(null);
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(category.id)}
                    disabled={loading}
                    className="text-danger"
                  >
                    Delete
                  </Button>
                </div>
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
        title="Add Category"
      >
        <form action={handleCreate} className="space-y-4">
          <Input name="name" label="Name" placeholder="e.g. Food" required />
          <Input
            name="color"
            label="Color"
            type="color"
            defaultValue="#2563EB"
            required
          />
          <Input name="icon" label="Icon (optional)" placeholder="e.g. 🍔" />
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
        isOpen={!!editingCategory}
        onClose={() => {
          setEditingCategory(null);
          setError(null);
        }}
        title="Edit Category"
      >
        {editingCategory && (
          <form action={handleUpdate} className="space-y-4">
            <input type="hidden" name="id" value={editingCategory.id} />
            <Input
              name="name"
              label="Name"
              defaultValue={editingCategory.name}
              required
            />
            <Input
              name="color"
              label="Color"
              type="color"
              defaultValue={editingCategory.color}
              required
            />
            <Input
              name="icon"
              label="Icon (optional)"
              defaultValue={editingCategory.icon ?? ""}
            />
            {error && <p className="text-sm text-danger">{error}</p>}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditingCategory(null)}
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
