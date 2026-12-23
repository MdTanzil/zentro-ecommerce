"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { Modal, Pagination, Price, SortHeader, type SortDir } from "@/components/ui";
import { useConfirm } from "@/components/confirm-dialog";
import { useShop } from "@/components/store-context";
import { brands } from "@/lib/data";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

const PER_PAGE = 10;

export default function AdminProductsPage() {
  const { toast, categories } = useShop();
  const [confirm, confirmDialog] = useConfirm();
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<Partial<Product> | null>(null);
  const [busy, setBusy] = useState(false);
  const [sortKey, setSortKey] = useState<"name" | "price" | "stock">("name");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const toggleSort = (key: typeof sortKey) => {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir(key === "name" ? "asc" : "desc"); }
    setPage(1);
  };

  const load = () => {
    fetch("/api/admin/products").then((r) => r.json()).then((d) => setProducts(d.products ?? [])).catch(() => {});
  };
  useEffect(load, []);

  const filtered = useMemo(
    () => products.filter((p) => `${p.name} ${p.brand} ${p.sku}`.toLowerCase().includes(search.toLowerCase())),
    [products, search]
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);
  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const cmp = sortKey === "name" ? a.name.localeCompare(b.name) : a[sortKey] - b[sortKey];
    return sortDir === "asc" ? cmp : -cmp;
  }), [filtered, sortKey, sortDir]);
  const paged = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const ok = await confirm({
      title: editing.id ? "Save product changes?" : "Add this product?",
      message: "Please check the details before saving.",
      lines: [
        `Product: ${editing.name || "(no name)"}`,
        `Price: ৳${(editing.price ?? 0).toLocaleString()} · Stock: ${editing.stock ?? 0}`,
        `Brand: ${editing.brand ?? "-"} · Category: ${editing.category ?? "-"}`,
      ],
      confirmLabel: editing.id ? "Save Changes" : "Add Product",
    });
    if (!ok) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Could not save product."); return; }
      toast(editing.id ? "Product updated." : "Product added to the store.");
      setEditing(null);
      load();
    } finally {
      setBusy(false);
    }
  };

  const [deleting, setDeleting] = useState<Product | null>(null);
  const remove = async () => {
    if (!deleting) return;
    const res = await fetch(`/api/admin/products?id=${deleting.id}`, { method: "DELETE" });
    if (res.ok) { toast("Product deleted."); load(); }
    setDeleting(null);
  };

  const field = (label: string, node: React.ReactNode) => (
    <div><label className="label">{label}</label>{node}</div>
  );

  return (
    <AdminShell title="Products">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Products ({products.length})</h1>
        <button className="btn-primary" onClick={() => setEditing({ name: "", price: 0, stock: 10, category: categories[0].slug, brand: brands[0].name, images: [] })}>
          <Plus size={15} /> Add Product
        </button>
      </div>
      <div className="relative mt-5 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search by name, brand or SKU..."
          className="input pl-9" aria-label="Search products" />
      </div>

      <div className="card mt-5 overflow-x-auto">
        <table className="table-base min-w-[820px]">
          <thead><tr>
              <SortHeader label="Product" active={sortKey === "name"} dir={sortDir} onClick={() => toggleSort("name")} />
              <th>Category</th>
              <SortHeader label="Price" active={sortKey === "price"} dir={sortDir} onClick={() => toggleSort("price")} />
              <SortHeader label="Stock" active={sortKey === "stock"} dir={sortDir} onClick={() => toggleSort("stock")} />
              <th>Sold</th><th>Rating</th><th>Actions</th>
            </tr></thead>
          <tbody>
            {paged.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-sm bg-ink-50">
                      <Image src={p.images[0]} alt="" fill sizes="48px" className="object-cover" />
                    </span>
                    <span className="min-w-0">
                      <span className="line-clamp-1 font-medium">{p.name}</span>
                      <span className="text-xs text-ink-500">{p.sku} · {p.brand}</span>
                    </span>
                  </div>
                </td>
                <td className="capitalize">{p.category.replaceAll("-", " ")}</td>
                <td><Price price={p.price} oldPrice={p.oldPrice} /></td>
                <td>
                  <span className={cn("badge", p.stock <= 0 ? "bg-danger-50 text-red-600" : p.stock <= 5 ? "bg-warning-50 text-yellow-700" : "bg-success-50 text-green-700")}>
                    {p.stock}
                  </span>
                </td>
                <td>{p.sold.toLocaleString()}</td>
                <td>{p.rating} ★</td>
                <td>
                  <span className="flex gap-1">
                    <button aria-label="Edit product" onClick={() => setEditing({ ...p })}
                      className="rounded-full p-2 text-ink-500 transition hover:bg-ink-50 hover:text-primary-600"><Pencil size={15} /></button>
                    <button aria-label="Delete product" onClick={() => setDeleting(p)}
                      className="rounded-full p-2 text-ink-500 transition hover:bg-danger-50 hover:text-danger-500"><Trash2 size={15} /></button>
                  </span>
                </td>
              </tr>
            ))}
            {paged.length === 0 && (
              <tr><td colSpan={7} className="py-8 text-center text-ink-600">No products match your search.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-sm text-ink-600">
          Showing {filtered.length === 0 ? 0 : (page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length} products
        </p>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} wide>
        {editing && (
          <form onSubmit={save}>
            <h3 className="text-lg font-semibold">{editing.id ? "Edit Product" : "Add Product"}</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                {field("Product Name", (
                  <input className="input" required value={editing.name || ""}
                    onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                ))}
              </div>
              {field("Category", (
                <select className="input" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                  {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
                </select>
              ))}
              {field("Brand", (
                <select className="input" value={editing.brand} onChange={(e) => setEditing({ ...editing, brand: e.target.value })}>
                  {brands.map((b) => <option key={b.slug}>{b.name}</option>)}
                </select>
              ))}
              {field("Price (BDT)", (
                <input className="input" type="number" min={1} required value={editing.price ?? ""}
                  onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} />
              ))}
              {field("Old Price (BDT, optional)", (
                <input className="input" type="number" min={0} value={editing.oldPrice ?? ""}
                  onChange={(e) => setEditing({ ...editing, oldPrice: e.target.value ? Number(e.target.value) : null })} />
              ))}
              {field("Stock", (
                <input className="input" type="number" min={0} value={editing.stock ?? 0}
                  onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })} />
              ))}
              {field("Badge", (
                <select className="input" value={editing.badge ?? ""} onChange={(e) => setEditing({ ...editing, badge: (e.target.value || null) as Product["badge"] })}>
                  <option value="">None</option><option>HOT</option><option>SALE</option><option>BEST DEALS</option>
                </select>
              ))}
              <div className="sm:col-span-2">
                {field("Image URL", (
                  <input className="input" value={editing.images?.[0] || ""} placeholder="https://images.unsplash.com/..."
                    onChange={(e) => setEditing({ ...editing, images: e.target.value ? [e.target.value] : [] })} />
                ))}
              </div>
              <div className="sm:col-span-2">
                {field("Short Description", (
                  <textarea className="input resize-none" rows={3} value={editing.shortDescription || ""}
                    onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })} />
                ))}
              </div>
            </div>
            <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={!!editing.featured}
                onChange={(e) => setEditing({ ...editing, featured: e.target.checked })} className="accent-primary-500" />
              Featured product (shows on homepage)
            </label>
            <div className="mt-5 flex gap-3">
              <button type="button" className="btn-outline-gray flex-1" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" disabled={busy} className="btn-primary flex-1">{busy ? "Saving..." : "Save Product"}</button>
            </div>
          </form>
        )}
      </Modal>
      <Modal open={!!deleting} onClose={() => setDeleting(null)}>
        {deleting && (
          <div>
            <h3 className="text-lg font-semibold">Delete Product?</h3>
            <p className="mt-2 text-sm text-ink-600">
              "{deleting.name}" will be removed from the store. This cannot be undone.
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
