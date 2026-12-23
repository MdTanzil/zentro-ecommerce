"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { Modal } from "@/components/ui";
import { useConfirm } from "@/components/confirm-dialog";
import { useShop } from "@/components/store-context";
import { formatBDT, slugify } from "@/lib/utils";
import type { Category } from "@/lib/types";

type CategoryRow = Category & { productCount: number; stockValue: number };

const ICONS = [
  "Laptop", "Smartphone", "Headphones", "Keyboard", "Camera", "Tv",
  "Gamepad2", "Watch", "Package", "Monitor", "Speaker", "Printer",
  "Mouse", "Tablet", "Router", "HardDrive",
];

export default function AdminCategoriesPage() {
  const { toast, refreshCategories } = useShop();
  const [confirm, confirmDialog] = useConfirm();
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [editing, setEditing] = useState<Partial<Category> | null>(null);
  const [deleting, setDeleting] = useState<CategoryRow | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    fetch("/api/admin/categories").then((r) => r.json()).then((d) => setCategories(d.categories ?? [])).catch(() => {});
  };
  useEffect(load, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const ok = await confirm({
      title: editing.id ? "Save category changes?" : "Add this category?",
      lines: [`Category: ${editing.name || "(no name)"}`, `Slug: ${editing.slug || slugify(editing.name || "")}`],
      confirmLabel: editing.id ? "Save Changes" : "Add Category",
    });
    if (!ok) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: editing.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Could not save category."); return; }
      toast(editing.id ? "Category updated." : "Category added to the store.");
      setEditing(null);
      load();
      refreshCategories();
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    const res = await fetch(`/api/admin/categories?id=${deleting.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { toast(data.error || "Could not delete category."); setDeleting(null); return; }
    toast("Category deleted.");
    setDeleting(null);
    load();
    refreshCategories();
  };

  const field = (label: string, node: React.ReactNode) => (
    <div><label className="label">{label}</label>{node}</div>
  );

  return (
    <AdminShell title="Categories">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Categories ({categories.length})</h1>
          <p className="mt-1 text-sm text-ink-600">
            Add, edit or remove shop categories. Changes appear in the header, shop filters and product form.
          </p>
        </div>
        <button
          className="btn-primary"
          onClick={() => setEditing({ name: "", slug: "", image: "", icon: "Package" })}
        >
          <Plus size={15} /> Add Category
        </button>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((c) => (
          <div key={c.id} className="card overflow-hidden">
            <div className="relative aspect-[16/7] bg-ink-50">
              <Image src={c.image} alt={c.name} fill sizes="360px" className="object-cover" />
              <span className="badge absolute left-3 top-3 bg-primary-500 text-white">{c.icon}</span>
            </div>
            <div className="p-5">
              <h2 className="font-semibold">{c.name}</h2>
              <p className="mt-1 text-sm text-ink-600">
                /{c.slug} · {c.productCount} products · Stock value {formatBDT(c.stockValue)}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href={`/shop?category=${c.slug}`} className="btn-outline">View in Shop</Link>
                <button
                  type="button"
                  onClick={() => setEditing({ ...c })}
                  className="btn-outline-gray"
                >
                  <Pencil size={14} /> Edit
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${c.name}`}
                  onClick={() => setDeleting(c)}
                  className="btn border border-ink-100 bg-white text-danger-500 hover:border-danger-500 hover:bg-danger-50"
                >
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={save}>
            <h3 className="text-lg font-semibold">{editing.id ? "Edit Category" : "Add Category"}</h3>
            <div className="mt-4 space-y-4">
              {field("Category Name", (
                <input
                  className="input" required value={editing.name || ""}
                  onChange={(e) => setEditing({
                    ...editing,
                    name: e.target.value,
                    slug: editing.id ? editing.slug : slugify(e.target.value),
                  })}
                  placeholder="e.g. Smart Home"
                />
              ))}
              {field("Slug (URL)", (
                <input
                  className="input" required value={editing.slug || ""}
                  onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                  placeholder="smart-home"
                />
              ))}
              {field("Icon", (
                <select
                  className="input" value={editing.icon || "Package"}
                  onChange={(e) => setEditing({ ...editing, icon: e.target.value })}
                >
                  {ICONS.map((icon) => <option key={icon}>{icon}</option>)}
                </select>
              ))}
              {field("Image URL", (
                <input
                  className="input" value={editing.image || ""}
                  placeholder="https://images.unsplash.com/..."
                  onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                />
              ))}
              {editing.image && (
                <div className="relative aspect-[16/7] overflow-hidden rounded-md bg-ink-50">
                  <Image src={editing.image} alt="Category preview" fill sizes="480px" className="object-cover" />
                </div>
              )}
            </div>
            <div className="mt-5 flex gap-3">
              <button type="button" className="btn-outline-gray flex-1" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" disabled={busy} className="btn-primary flex-1">
                {busy ? "Saving..." : "Save Category"}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!deleting} onClose={() => setDeleting(null)}>
        {deleting && (
          <div>
            <h3 className="text-lg font-semibold">Delete Category?</h3>
            <p className="mt-2 text-sm text-ink-600">
              {deleting.productCount > 0
                ? `"${deleting.name}" still has ${deleting.productCount} product(s). Move those products to another category first — deletion will be blocked until then.`
                : `"${deleting.name}" will be removed from the store. This cannot be undone.`}
            </p>
            <div className="mt-5 flex gap-3">
              <button className="btn-outline-gray flex-1" onClick={() => setDeleting(null)}>Cancel</button>
              <button className="btn flex-1 bg-danger-500 text-white hover:bg-red-600" onClick={remove}>Delete</button>
            </div>
          </div>
        )}
      </Modal>
      {confirmDialog}
    </AdminShell>
  );
}
