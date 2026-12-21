"use client";

import { FormEvent, useMemo, useState } from "react";
import { Check, FolderTree, Pencil, Plus, Trash2, X } from "lucide-react";

import {
  Category,
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/lib/categoryApi";

import { useFeedback } from "../components/feedback";
import { invalidateLive } from "../hooks/useLiveData";
import {
  Card,
  EmptyState,
  ErrorBanner,
  RefreshButton,
  SearchInput,
  SectionHeader,
  TableSkeleton,
} from "../components/ui";

type Props = {
  categories: Category[];
  loading: boolean;
  error: string;
  refreshing: boolean;
  onRefresh: () => Promise<void> | void;
  onRemoveLocal: (id: string) => void;
};

export default function CategoryManagement({
  categories,
  loading,
  error,
  refreshing,
  onRefresh,
  onRemoveLocal,
}: Props) {
  const { toast, confirm } = useFeedback();

  const [name, setName] = useState("");
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...categories]
      .filter(
        (category) =>
          !query ||
          category.name.toLowerCase().includes(query) ||
          category.slug?.toLowerCase().includes(query)
      )
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [categories, search]);

  /** Re-fetch categories and tell the products list to refresh its counts/names too. */
  const syncEverywhere = async () => {
    invalidateLive("products");
    await onRefresh();
  };

  const handleCreate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const trimmed = name.trim();

    if (!trimmed) {
      setFormError("Category name is required.");
      return;
    }

    try {
      setSaving(true);
      setFormError("");

      await createCategory(trimmed);

      setName("");
      toast.success(`Category "${trimmed}" created.`);

      await syncEverywhere();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Failed to create category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!editingId) return;

    const trimmed = editingName.trim();

    if (!trimmed) {
      toast.error("Category name is required.");
      return;
    }

    try {
      setSaving(true);

      await updateCategory(editingId, trimmed);

      setEditingId(null);
      setEditingName("");
      toast.success("Category updated.");

      await syncEverywhere();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to update category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (category: Category) => {
    const productCount = category._count?.products ?? 0;

    const confirmed = await confirm({
      title: "Delete category?",
      message: (
        <>
          <strong>{category.name}</strong> will be deleted.
          {productCount > 0 && (
            <>
              {" "}
              It is currently used by <strong>{productCount}</strong>{" "}
              {productCount === 1 ? "product" : "products"}.
            </>
          )}
        </>
      ),
      confirmLabel: "Delete category",
      tone: "danger",
    });

    if (!confirmed) return;

    try {
      setDeletingId(category.id);

      const message = await deleteCategory(category.id);

      onRemoveLocal(category.id);
      toast.success(message || "Category deleted.");

      await syncEverywhere();
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete category."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const startEditing = (category: Category) => {
    setEditingId(category.id);
    setEditingName(category.name);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingName("");
  };

  return (
    <div className="space-y-5">
      <SectionHeader
        title="Categories"
        description="Organise your products. Changes appear instantly in the product forms."
        actions={<RefreshButton onClick={onRefresh} refreshing={refreshing} />}
      />

      {error && (
        <ErrorBanner
          message={error}
          hasData={categories.length > 0}
          onRetry={onRefresh}
        />
      )}

      {/* Create */}
      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-gray-200 bg-gray-50 p-5"
      >
        <label
          htmlFor="new-category"
          className="mb-3 block text-sm font-semibold text-gray-900"
        >
          Add a new category
        </label>

        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            id="new-category"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setFormError("");
            }}
            placeholder="e.g. Electronics"
            maxLength={100}
            className="flex-1 rounded-lg border border-gray-200 bg-white px-4 py-2.5 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />

          <button
            type="submit"
            disabled={saving || !name.trim()}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={18} />
            {saving && !editingId ? "Saving..." : "Add category"}
          </button>
        </div>

        {formError && (
          <p className="mt-2 text-sm text-red-600">{formError}</p>
        )}
      </form>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm font-medium text-gray-700">
          All categories ({categories.length})
        </p>

        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search categories..."
        />
      </div>

      <Card className="overflow-hidden">
        {loading ? (
          <TableSkeleton rows={4} cols={4} />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<FolderTree size={28} />}
            title={
              categories.length === 0
                ? "No categories yet"
                : "No categories match your search"
            }
            description={
              categories.length === 0
                ? "Create your first category above."
                : undefined
            }
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="border-b border-gray-100 bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 font-medium">Slug</th>
                  <th className="px-5 py-3 font-medium">Products</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {visible.map((category) => (
                  <tr key={category.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3">
                      {editingId === category.id ? (
                        <form
                          onSubmit={handleUpdate}
                          className="flex min-w-[240px] items-center gap-2"
                        >
                          <input
                            autoFocus
                            value={editingName}
                            onChange={(e) => setEditingName(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === "Escape") cancelEditing();
                            }}
                            maxLength={100}
                            className="min-w-0 flex-1 rounded-lg border border-gray-200 px-3 py-1.5 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                          />

                          <button
                            type="submit"
                            disabled={saving || !editingName.trim()}
                            aria-label="Save category"
                            className="rounded-lg bg-blue-600 p-2 text-white hover:bg-blue-700 disabled:opacity-50"
                          >
                            <Check size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={cancelEditing}
                            aria-label="Cancel editing"
                            className="rounded-lg border border-gray-200 p-2 hover:bg-gray-100"
                          >
                            <X size={16} />
                          </button>
                        </form>
                      ) : (
                        <span className="font-medium text-gray-900">
                          {category.name}
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-3 text-gray-500">{category.slug}</td>

                    <td className="px-5 py-3 text-gray-700">
                      {category._count?.products ?? "-"}
                    </td>

                    <td className="px-5 py-3">
                      {editingId !== category.id && (
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => startEditing(category)}
                            disabled={saving || deletingId !== null}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-1.5 font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                          >
                            <Pencil size={14} />
                            Edit
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(category)}
                            disabled={deletingId !== null || saving}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            <Trash2 size={14} />
                            {deletingId === category.id ? "Deleting..." : "Delete"}
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
