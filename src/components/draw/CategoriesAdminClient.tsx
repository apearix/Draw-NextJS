"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { FolderKanban, Loader2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { clientApi } from "@/lib/clientApi";
import type { DrawCategory } from "@/types/draw";

export function CategoriesAdminClient() {
  const [categories, setCategories] = useState<DrawCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [iconName, setIconName] = useState("sparkles");
  const [sortOrder, setSortOrder] = useState(0);
  const [saving, setSaving] = useState(false);

  const reload = useCallback(async () => {
    try {
      const data = await clientApi<DrawCategory[]>(
        "/api/admin/categories",
        { method: "GET" },
        true,
      );
      setCategories(data);
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to load categories.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    clientApi<DrawCategory[]>("/api/admin/categories", { method: "GET" }, true)
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch((err) => {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load categories.",
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await clientApi(
        "/api/admin/categories",
        {
          method: "POST",
          body: JSON.stringify({
            name: name.trim(),
            icon_name: iconName.trim() || "sparkles",
            sort_order: Number(sortOrder) || 0,
          }),
        },
        true,
      );
      toast.success("Category created.");
      setName("");
      setSortOrder(0);
      await reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Create failed.");
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (cat: DrawCategory) => {
    try {
      await clientApi(
        `/api/admin/categories/${cat.id}`,
        {
          method: "PATCH",
          body: JSON.stringify({ is_active: !cat.is_active }),
        },
        true,
      );
      toast.success("Category updated.");
      await reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed.");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await clientApi(`/api/admin/categories/${id}`, { method: "DELETE" }, true);
      toast.success("Category deleted.");
      await reload();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed.");
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border-accent bg-primary-light px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">
            <FolderKanban className="h-3.5 w-3.5" />
            Taxonomy
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-heading">
            Illustration Categories
          </h1>
        </div>
        <Link
          href="/admin/moderation"
          className="rounded-xl border border-border bg-white px-4 py-2 text-xs font-semibold text-heading hover:bg-surface-alt"
        >
          ← Moderation Queue
        </Link>
      </div>

      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-border bg-white p-4 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-5">
          <label htmlFor="cat-name" className="block">
            Category Name
          </label>
          <input
            id="cat-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. HealthTech"
          />
        </div>
        <div className="sm:col-span-3">
          <label htmlFor="cat-icon" className="block">
            Lucide Icon
          </label>
          <input
            id="cat-icon"
            type="text"
            value={iconName}
            onChange={(e) => setIconName(e.target.value)}
            placeholder="sparkles"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="cat-order" className="block">
            Order
          </label>
          <input
            id="cat-order"
            type="number"
            min={0}
            value={sortOrder}
            onChange={(e) => setSortOrder(Number(e.target.value))}
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-primary text-xs font-semibold text-white hover:bg-primary-hover disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>Add</span>
          </button>
        </div>
      </form>

      <div className="overflow-hidden rounded-2xl border border-border bg-white">
        {loading ? (
          <div className="flex items-center justify-center py-14 text-sm text-muted">
            <Loader2 className="mr-2 h-4 w-4 animate-spin text-primary" />
            Loading categories...
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-surface text-muted uppercase">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Slug</th>
                <th className="px-4 py-3">Icon</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-surface/60">
                  <td className="px-4 py-3 font-mono text-muted">{cat.sort_order}</td>
                  <td className="px-4 py-3 font-semibold text-heading">{cat.name}</td>
                  <td className="px-4 py-3 font-mono text-muted">{cat.slug}</td>
                  <td className="px-4 py-3 text-body">{cat.icon_name}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => handleToggleActive(cat)}
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                        cat.is_active
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {cat.is_active ? "Active" : "Hidden"}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => handleDelete(cat.id)}
                      title="Delete category"
                      className="inline-flex rounded-lg p-1.5 text-muted hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
