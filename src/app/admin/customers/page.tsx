"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { AddressFields } from "@/components/address-fields";
import { emptyBdAddress, type BdAddress } from "@/lib/bd-address";
import { Modal, Pagination, SortHeader, StatusPill, type SortDir } from "@/components/ui";
import { useConfirm } from "@/components/confirm-dialog";
import { useShop } from "@/components/store-context";
import { formatBDT, formatDate } from "@/lib/utils";
import type { Order, PublicUser, Role } from "@/lib/types";

type CustomerRow = PublicUser & { orderCount: number; totalSpent: number; address?: string; addressParts?: BdAddress | null };
type CustomerForm = {
  id?: string; name: string; email: string; phone: string;
  addressParts: BdAddress; role: Role; password: string;
};

const PER_PAGE = 10;
const EMPTY: CustomerForm = { name: "", email: "", phone: "", addressParts: emptyBdAddress, role: "CUSTOMER", password: "" };

export default function AdminCustomersPage() {
  const { toast, user: currentAdmin } = useShop();
  const [confirm, confirmDialog] = useConfirm();
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<CustomerForm | null>(null);
  const [deleting, setDeleting] = useState<CustomerRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [detail, setDetail] = useState<CustomerRow | null>(null);
  const [allOrders, setAllOrders] = useState<Order[]>([]);
  const [sortKey, setSortKey] = useState<"name" | "createdAt" | "totalSpent" | "orderCount">("createdAt");
  const [sortDir, setSortDir] = useState<SortDir>("desc");
  const toggleSort = (key: typeof sortKey) => {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir(key === "name" ? "asc" : "desc"); }
    setPage(1);
  };

  const load = () => {
    fetch("/api/admin/customers").then((r) => r.json()).then((d) => setCustomers(d.customers ?? [])).catch(() => {});
  };
  useEffect(load, []);
  useEffect(() => {
    fetch("/api/admin/orders").then((r) => r.json()).then((d) => setAllOrders(d.orders ?? [])).catch(() => {});
  }, []);
  const detailOrders = detail
    ? allOrders
        .filter((o) => o.userId === detail.id || o.email.toLowerCase() === detail.email.toLowerCase())
        .sort((a, b) => b.seqId - a.seqId)
    : [];

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return customers.filter((c) =>
      !q || `${c.name} ${c.email} ${c.phone || ""}`.toLowerCase().includes(q));
  }, [customers, search]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);
  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const cmp = sortKey === "name" || sortKey === "createdAt"
      ? String(a[sortKey]).localeCompare(String(b[sortKey]))
      : a[sortKey] - b[sortKey];
    return sortDir === "asc" ? cmp : -cmp;
  }), [filtered, sortKey, sortDir]);
  const paged = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const ok = await confirm({
      title: editing.id ? "Save customer changes?" : "Add this customer?",
      lines: [
        `Customer: ${editing.name || "(no name)"} (${editing.email || "no email"})`,
        `Role: ${editing.role}`,
        ...(editing.password ? [editing.id ? "Password will be reset to the new password." : "Account will be created with the given password."] : []),
      ],
      confirmLabel: editing.id ? "Save Changes" : "Add Customer",
    });
    if (!ok) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/customers", {
        method: editing.id ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Could not save customer."); return; }
      toast(editing.id ? "Customer updated." : "Customer added.");
      setEditing(null);
      load();
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    if (!deleting) return;
    const res = await fetch(`/api/admin/customers?id=${deleting.id}`, { method: "DELETE" });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) { toast(data.error || "Could not delete customer."); setDeleting(null); return; }
    toast("Customer deleted.");
    setDeleting(null);
    load();
  };

  const field = (label: string, node: React.ReactNode) => (
    <div><label className="label">{label}</label>{node}</div>
  );

  return (
    <AdminShell title="Customers">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Customers ({customers.length})</h1>
        <button className="btn-primary" onClick={() => setEditing({ ...EMPTY })}>
          <Plus size={15} /> Add Customer
        </button>
      </div>
      <div className="relative mt-5 max-w-md">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search by name, email or phone..."
          className="input pl-9"
          aria-label="Search customers"
        />
      </div>
      <div className="card mt-5 overflow-x-auto">
        <table className="table-base min-w-[860px]">
          <thead><tr>
              <SortHeader label="Customer" active={sortKey === "name"} dir={sortDir} onClick={() => toggleSort("name")} />
              <th>Role</th><th>Phone</th>
              <SortHeader label="Orders" active={sortKey === "orderCount"} dir={sortDir} onClick={() => toggleSort("orderCount")} />
              <SortHeader label="Total Spent" active={sortKey === "totalSpent"} dir={sortDir} onClick={() => toggleSort("totalSpent")} />
              <SortHeader label="Joined" active={sortKey === "createdAt"} dir={sortDir} onClick={() => toggleSort("createdAt")} />
              <th>Actions</th>
            </tr></thead>
          <tbody>
            {paged.map((c) => (
              <tr key={c.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-bold text-white" style={{ backgroundColor: c.avatarColor }}>
                      {c.name.charAt(0)}
                    </span>
                    <span className="min-w-0">
                      <button type="button" onClick={() => setDetail(c)} className="block text-left font-medium text-secondary-600 hover:underline">
                        {c.name}{c.id === currentAdmin?.id ? " (you)" : ""}
                      </button>
                      <span className="text-xs text-ink-500">{c.email}</span>
                      {c.address && <span className="block max-w-[260px] truncate text-xs text-ink-400">{c.address}</span>}
                    </span>
                  </div>
                </td>
                <td>
                  <span className={`badge ${c.role === "ADMIN" ? "bg-primary-50 text-primary-600" : "bg-secondary-50 text-secondary-600"}`}>
                    {c.role}
                  </span>
                </td>
                <td>{c.phone || "—"}</td>
                <td>{c.orderCount}</td>
                <td className="font-semibold">{formatBDT(c.totalSpent)}</td>
                <td>{formatDate(c.createdAt)}</td>
                <td>
                  <span className="flex gap-1">
                    <button
                      aria-label={`View ${c.name} details and orders`}
                      onClick={() => setDetail(c)}
                      className="rounded-full p-2 text-ink-500 transition hover:bg-ink-50 hover:text-secondary-600"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      aria-label={`Edit ${c.name}`}
                      onClick={() => setEditing({
                        id: c.id, name: c.name, email: c.email, phone: c.phone || "",
                        addressParts: c.addressParts ?? { ...emptyBdAddress, address: c.address || "" }, role: c.role, password: "",
                      })}
                      className="rounded-full p-2 text-ink-500 transition hover:bg-ink-50 hover:text-primary-600"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      aria-label={`Delete ${c.name}`}
                      onClick={() => setDeleting(c)}
                      className="rounded-full p-2 text-ink-500 transition hover:bg-danger-50 hover:text-danger-500"
                    >
                      <Trash2 size={15} />
                    </button>
                  </span>
                </td>
              </tr>
            ))}
            {paged.length === 0 && (
              <tr><td colSpan={7} className="py-8 text-center text-ink-600">No customers match your search.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-sm text-ink-600">
          Showing {filtered.length === 0 ? 0 : (page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length} customers
        </p>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <Modal open={!!detail} onClose={() => setDetail(null)} wide>
        {detail && (
          <div>
            <div className="flex items-center gap-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-xl font-bold text-white" style={{ backgroundColor: detail.avatarColor }}>
                {detail.name.charAt(0)}
              </span>
              <div>
                <h3 className="text-lg font-semibold">{detail.name}</h3>
                <p className="text-sm text-ink-500">{detail.email} · {detail.role} · Joined {formatDate(detail.createdAt)}</p>
              </div>
              <span className="ml-auto text-right">
                <span className="block text-lg font-bold text-secondary-500">{formatBDT(detail.totalSpent)}</span>
                <span className="text-xs text-ink-500">total spent · {detail.orderCount} orders</span>
              </span>
            </div>
            <div className="mt-4 grid gap-3 rounded-md bg-ink-50 p-4 text-sm sm:grid-cols-2">
              <p><span className="font-medium text-ink-700">Phone:</span> {detail.phone || "—"}</p>
              <p><span className="font-medium text-ink-700">Address:</span> {detail.address || "—"}</p>
            </div>
            <h4 className="mt-6 font-semibold">Order History ({detailOrders.length})</h4>
            {detailOrders.length === 0 ? (
              <p className="mt-3 text-sm text-ink-600">This customer has not placed any orders yet.</p>
            ) : (
              <div className="mt-3 overflow-x-auto rounded-md border border-ink-100">
                <table className="table-base min-w-[620px]">
                  <thead><tr><th>Order ID</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th></tr></thead>
                  <tbody>
                    {detailOrders.map((o) => (
                      <tr key={o.id}>
                        <td>
                          <Link href={`/admin/orders?order=${o.seqId}`} className="font-bold text-secondary-500 hover:underline">
                            #{o.seqId}
                          </Link>
                          <span className="block text-xs text-ink-500">{o.number}{o.userId ? "" : " · guest checkout"}</span>
                        </td>
                        <td className="whitespace-nowrap">{formatDate(o.createdAt)}</td>
                        <td className="max-w-[260px]">
                          <span className="block truncate">{o.items.map((i) => `${i.name} × ${i.quantity}`).join(", ")}</span>
                        </td>
                        <td className="whitespace-nowrap font-semibold">{formatBDT(o.total)}</td>
                        <td><StatusPill status={o.status} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <p className="mt-3 text-xs text-ink-500">Click an order ID to open that order for viewing or editing. Guest orders placed with the same email are included.</p>
          </div>
        )}
      </Modal>

      <Modal open={!!editing} onClose={() => setEditing(null)} wide>
        {editing && (
          <form onSubmit={save}>
            <h3 className="text-lg font-semibold">{editing.id ? "Edit Customer" : "Add Customer"}</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {field("Full Name", (
                <input className="input" required value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              ))}
              {field("Email", (
                <input className="input" type="email" required value={editing.email}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
              ))}
              {field("Phone", (
                <input className="input" value={editing.phone} placeholder="+8801XXXXXXXXX"
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
              ))}
              {field("Role", (
                <select
                  className="input" value={editing.role}
                  disabled={editing.id === currentAdmin?.id}
                  onChange={(e) => setEditing({ ...editing, role: e.target.value as Role })}
                >
                  <option value="CUSTOMER">Customer</option>
                  <option value="ADMIN">Admin</option>
                </select>
              ))}
              <div className="sm:col-span-2">
                <span className="label">Address</span>
                <AddressFields
                  idPrefix="admin-customer"
                  value={editing.addressParts}
                  onChange={(addressParts) => setEditing({ ...editing, addressParts })}
                />
              </div>
              <div className="sm:col-span-2">
                {field(editing.id ? "Set New Password (leave blank to keep current)" : "Password", (
                  <input
                    className="input" type="password" autoComplete="new-password"
                    required={!editing.id} minLength={6} value={editing.password}
                    placeholder={editing.id ? "••••••••" : "Minimum 6 characters"}
                    onChange={(e) => setEditing({ ...editing, password: e.target.value })}
                  />
                ))}
              </div>
            </div>
            {editing.id === currentAdmin?.id && (
              <p className="mt-3 text-sm text-ink-600">This is your own account — your admin role cannot be removed here.</p>
            )}
            <div className="mt-5 flex gap-3">
              <button type="button" className="btn-outline-gray flex-1" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" disabled={busy} className="btn-primary flex-1">
                {busy ? "Saving..." : "Save Customer"}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!deleting} onClose={() => setDeleting(null)}>
        {deleting && (
          <div>
            <h3 className="text-lg font-semibold">Delete Customer?</h3>
            <p className="mt-2 text-sm text-ink-600">
              {deleting.orderCount > 0
                ? `${deleting.name} has ${deleting.orderCount} order(s) on record, so this account cannot be deleted.`
                : `${deleting.name} (${deleting.email}) will be removed. This cannot be undone.`}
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
