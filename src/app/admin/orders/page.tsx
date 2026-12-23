"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { Copy, Pencil, Search } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { OrderDetailsView } from "@/components/order-view";
import { AddressFields } from "@/components/address-fields";
import { zoneLabel } from "@/lib/bd-address";
import { Modal, Pagination, SortHeader, StatusPill, type SortDir } from "@/components/ui";
import { useConfirm } from "@/components/confirm-dialog";
import { useShop } from "@/components/store-context";
import { formatBDT, formatDate } from "@/lib/utils";
import type { Order, OrderStatus } from "@/lib/types";

const STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "PACKAGING", "ON_THE_ROAD", "DELIVERED", "CANCELLED"];

const PER_PAGE = 10;

export default function AdminOrdersPage() {
  const { toast } = useShop();
  const [confirm, confirmDialog] = useConfirm();
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [viewing, setViewing] = useState<Order | null>(null);
  const [editing, setEditing] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);
  const [page, setPage] = useState(1);
  const [sortKey, setSortKey] = useState<"seqId" | "createdAt" | "total">("seqId");
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const toggleSort = (key: typeof sortKey) => {
    if (key === sortKey) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(key); setSortDir(key === "seqId" ? "asc" : "desc"); }
    setPage(1);
  };

  const load = () => {
    fetch("/api/admin/orders").then((r) => r.json()).then((d) => {
      const list: Order[] = d.orders ?? [];
      setOrders(list);
      // Deep link from customer details: /admin/orders?order=<id>
      const wanted = new URLSearchParams(window.location.search).get("order");
      if (wanted) {
        const found = list.find((o) => String(o.seqId) === wanted.replace(/^#/, "") || o.number === wanted);
        if (found) setViewing(found);
      }
    }).catch(() => {});
  };
  useEffect(load, []);

  const filtered = useMemo(() => orders.filter((o) => {
    if (statusFilter && o.status !== statusFilter) return false;
    const q = search.toLowerCase();
    return !q || `#${o.seqId} ${o.seqId} ${o.number} ${o.customerName} ${o.email} ${o.phone}`.toLowerCase().includes(q);
  }), [orders, search, statusFilter]);
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  useEffect(() => { if (page > totalPages) setPage(totalPages); }, [page, totalPages]);
  const sorted = useMemo(() => [...filtered].sort((a, b) => {
    const av = sortKey === "createdAt" ? a.createdAt : a[sortKey];
    const bv = sortKey === "createdAt" ? b.createdAt : b[sortKey];
    const cmp = typeof av === "string" ? av.localeCompare(String(bv)) : Number(av) - Number(bv);
    return sortDir === "asc" ? cmp : -cmp;
  }), [filtered, sortKey, sortDir]);
  const paged = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const update = async (number: string, patch: { status?: OrderStatus; paymentStatus?: string }) => {
    const order = orders.find((o) => o.number === number);
    const ok = await confirm({
      title: "Update this order?",
      lines: [
        `Order: #${order?.seqId ?? ""} (${number}) — ${order?.customerName ?? ""}`,
        ...(patch.status ? [`Status: ${order?.status ?? ""} → ${patch.status}`] : []),
        ...(patch.paymentStatus ? [`Payment: ${order?.paymentStatus ?? ""} → ${patch.paymentStatus}`] : []),
      ],
      confirmLabel: "Update Order",
      destructive: patch.status === "CANCELLED",
    });
    if (!ok) return;
    const res = await fetch("/api/admin/orders", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ number, ...patch }),
    });
    const data = await res.json();
    if (!res.ok) { toast(data.error || "Update failed."); return; }
    toast("Order updated.");
    setOrders((prev) => prev.map((o) => (o.number === number ? data.order : o)));
    if (viewing?.number === number) setViewing(data.order);
  };

  const saveEdit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const ok = await confirm({
      title: `Save changes to order #${editing.seqId}?`,
      message: "Please check the details before saving.",
      lines: [
        `Customer: ${editing.customerName} (${editing.phone})`,
        `Status: ${editing.status} · Payment: ${editing.paymentMethod} / ${editing.paymentStatus}`,
        `Items: ${editing.items.reduce((n, i) => n + i.quantity, 0)} · Total: ${formatBDT(editTotal)}`,
      ],
      confirmLabel: "Save Changes",
      destructive: editing.status === "CANCELLED",
    });
    if (!ok) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          number: editing.number,
          customerName: editing.customerName,
          email: editing.email,
          phone: editing.phone,
          address: editing.address,
          city: editing.zone === "OUTSIDE_DHAKA" ? (editing.district || editing.city) : "Dhaka",
          area: editing.area,
          postalCode: editing.postalCode,
          zone: editing.zone ?? "INSIDE_DHAKA",
          district: editing.district ?? editing.city,
          status: editing.status,
          paymentMethod: editing.paymentMethod,
          paymentStatus: editing.paymentStatus,
          transactionId: editing.transactionId || "",
          shipping: editing.shipping,
          discount: editing.discount,
          tax: editing.tax,
          items: editing.items.map((i) => ({ productId: i.productId, quantity: i.quantity })),
        }),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Could not save order."); return; }
      toast(`Order #${editing.seqId} updated.`);
      setOrders((prev) => prev.map((o) => (o.number === editing.number ? data.order : o)));
      if (viewing?.number === editing.number) setViewing(data.order);
      setEditing(null);
    } finally {
      setBusy(false);
    }
  };

  const editField = (label: string, node: React.ReactNode) => (
    <div><label className="label">{label}</label>{node}</div>
  );
  const editSubtotal = editing ? editing.items.reduce((sum, i) => sum + i.price * i.quantity, 0) : 0;
  const editTotal = editing
    ? Math.max(0, editSubtotal + editing.shipping - editing.discount + editing.tax)
    : 0;

  return (
    <AdminShell title="Orders">
      <h1 className="text-xl font-semibold">Orders ({orders.length})</h1>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative max-w-md flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search order, customer, phone..." className="input pl-9" aria-label="Search orders" />
        </div>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="input sm:w-52" aria-label="Filter by status">
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
        </select>
      </div>

      <div className="card mt-5 overflow-x-auto">
        <table className="table-base min-w-[980px]">
          <thead>
            <tr>
              <SortHeader label="Order ID" active={sortKey === "seqId"} dir={sortDir} onClick={() => toggleSort("seqId")} />
              <th>Customer</th><th>Payment</th>
              <SortHeader label="Date" active={sortKey === "createdAt"} dir={sortDir} onClick={() => toggleSort("createdAt")} />
              <SortHeader label="Total" active={sortKey === "total"} dir={sortDir} onClick={() => toggleSort("total")} />
              <th>Status</th><th>Update Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paged.map((o) => (
              <tr key={o.id}>
                <td>
                  <span className="flex items-center gap-1.5">
                    <button onClick={() => setViewing(o)} className="text-base font-bold text-secondary-500 hover:underline">#{o.seqId}</button>
                    <button
                      type="button"
                      aria-label={`Copy order ID ${o.seqId}`}
                      title="Copy order ID"
                      onClick={() => { navigator.clipboard?.writeText(String(o.seqId)); toast(`Order ID ${o.seqId} copied.`); }}
                      className="rounded-full p-1 text-ink-400 transition hover:bg-ink-50 hover:text-primary-600"
                    >
                      <Copy size={13} />
                    </button>
                  </span>
                  <span className="block text-xs text-ink-500">{o.number} · {o.items.reduce((s, i) => s + i.quantity, 0)} items</span>
                </td>
                <td>
                  <span className="font-medium">{o.customerName}</span>
                  <span className="block text-xs text-ink-500">{o.phone} · {zoneLabel(o.zone)} · {o.district ?? o.city}, {o.area}</span>
                </td>
                <td>
                  <span className="font-medium">{o.paymentMethod}</span>
                  <span className="mt-1 block"><StatusPill status={o.paymentStatus} /></span>
                </td>
                <td className="whitespace-nowrap">{formatDate(o.createdAt)}</td>
                <td className="whitespace-nowrap font-semibold">{formatBDT(o.total)}</td>
                <td><StatusPill status={o.status} /></td>
                <td>
                  <select
                    value={o.status}
                    onChange={async (e) => { const el = e.currentTarget; await update(o.number, { status: el.value as OrderStatus }); el.value = o.status; }}
                    className="rounded-sm border border-ink-100 px-2 py-1.5 text-sm outline-none focus:border-secondary-500"
                    aria-label={`Update status for order ${o.seqId}`}
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
                  </select>
                </td>
                <td>
                  <button
                    type="button"
                    aria-label={`Edit order ${o.seqId}`}
                    onClick={() => setEditing(structuredClone(o))}
                    className="flex items-center gap-1.5 rounded-sm border border-ink-100 px-2.5 py-1.5 text-sm font-medium transition hover:border-primary-500 hover:text-primary-600"
                  >
                    <Pencil size={14} /> Edit
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={8} className="py-8 text-center text-ink-600">No orders match your search.</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="mt-5 flex flex-col items-center justify-between gap-3 sm:flex-row">
        <p className="text-sm text-ink-600">
          Showing {filtered.length === 0 ? 0 : (page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length} orders
        </p>
        <Pagination page={page} totalPages={totalPages} onChange={setPage} />
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} wide>
        {editing && (
          <form onSubmit={saveEdit}>
            <h3 className="text-lg font-semibold">Edit Order #{editing.seqId} <span className="text-sm font-normal text-ink-500">({editing.number})</span></h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {editField("Customer Name", (
                <input className="input" required value={editing.customerName}
                  onChange={(e) => setEditing({ ...editing, customerName: e.target.value })} />
              ))}
              {editField("Email", (
                <input className="input" type="email" required value={editing.email}
                  onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
              ))}
              {editField("Phone", (
                <input className="input" value={editing.phone}
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
              ))}
              <div className="sm:col-span-2">
                <span className="label">Delivery Address</span>
                <AddressFields
                  idPrefix="admin-order"
                  value={{
                    zone: editing.zone ?? "INSIDE_DHAKA",
                    address: editing.address,
                    area: editing.area,
                    district: editing.district ?? editing.city,
                    postalCode: editing.postalCode,
                  }}
                  onChange={(d) => setEditing({
                    ...editing,
                    zone: d.zone,
                    address: d.address,
                    area: d.area,
                    district: d.district,
                    city: d.zone === "INSIDE_DHAKA" ? "Dhaka" : d.district,
                    postalCode: d.postalCode,
                  })}
                />
              </div>
              {editField("Order Status", (
                <select className="input" value={editing.status}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value as OrderStatus })}>
                  {STATUSES.map((st) => <option key={st} value={st}>{st.replaceAll("_", " ")}</option>)}
                </select>
              ))}
              {editField("Payment Method", (
                <select className="input" value={editing.paymentMethod}
                  onChange={(e) => setEditing({ ...editing, paymentMethod: e.target.value as Order["paymentMethod"] })}>
                  <option value="COD">Cash on Delivery</option>
                  <option value="BKASH">bKash</option>
                  <option value="NAGAD">Nagad</option>
                  <option value="CARD">Card</option>
                </select>
              ))}
              {editField("Payment Status", (
                <select className="input" value={editing.paymentStatus}
                  onChange={(e) => setEditing({ ...editing, paymentStatus: e.target.value as Order["paymentStatus"] })}>
                  <option value="UNPAID">Unpaid</option>
                  <option value="PAID">Paid</option>
                  <option value="PENDING_VERIFICATION">Pending Verification</option>
                </select>
              ))}
              {editField("Transaction ID (bKash/Nagad)", (
                <input className="input" value={editing.transactionId || ""}
                  onChange={(e) => setEditing({ ...editing, transactionId: e.target.value })} />
              ))}
            </div>

            <h4 className="mt-6 text-sm font-bold uppercase tracking-wide">Items</h4>
            <div className="mt-2 divide-y divide-ink-100 rounded-md border border-ink-100">
              {editing.items.map((item, idx) => (
                <div key={item.productId + (item.variant || "")} className="flex flex-wrap items-center gap-3 px-4 py-3">
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{item.name}</span>
                    <span className="text-xs text-ink-500">{formatBDT(item.price)} each{item.variant ? ` · ${item.variant}` : ""}</span>
                  </span>
                  <label className="flex items-center gap-2 text-sm">
                    Qty
                    <input
                      type="number" min={0} max={99} value={item.quantity}
                      aria-label={`Quantity for ${item.name}`}
                      className="input w-20 text-center"
                      onChange={(e) => {
                        const items = editing.items.map((it, i) =>
                          i === idx ? { ...it, quantity: Math.max(0, Math.floor(Number(e.target.value) || 0)) } : it);
                        setEditing({ ...editing, items });
                      }}
                    />
                  </label>
                  <span className="w-28 text-right text-sm font-semibold">{formatBDT(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>
            <p className="mt-2 text-xs text-ink-500">Set quantity to 0 to remove a line. Stock adjusts automatically; cancelling restores stock.</p>

            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {editField("Shipping (BDT)", (
                <input className="input" type="number" min={0} value={editing.shipping}
                  onChange={(e) => setEditing({ ...editing, shipping: Number(e.target.value) || 0 })} />
              ))}
              {editField("Discount (BDT)", (
                <input className="input" type="number" min={0} value={editing.discount}
                  onChange={(e) => setEditing({ ...editing, discount: Number(e.target.value) || 0 })} />
              ))}
              {editField("Tax (BDT)", (
                <input className="input" type="number" min={0} value={editing.tax}
                  onChange={(e) => setEditing({ ...editing, tax: Number(e.target.value) || 0 })} />
              ))}
            </div>
            <div className="mt-4 space-y-1 rounded-md bg-ink-50 px-4 py-3 text-sm">
              <p className="flex justify-between"><span className="text-ink-600">Subtotal</span><span>{formatBDT(editSubtotal)}</span></p>
              <p className="flex justify-between"><span className="text-ink-600">Shipping</span><span>{formatBDT(editing.shipping)}</span></p>
              <p className="flex justify-between"><span className="text-ink-600">Discount</span><span>−{formatBDT(editing.discount)}</span></p>
              <p className="flex justify-between border-t border-ink-100 pt-2 text-base font-bold">
                <span>Total</span><span className="text-secondary-600">{formatBDT(editTotal)}</span>
              </p>
            </div>

            <div className="mt-5 flex gap-3">
              <button type="button" className="btn-outline-gray flex-1" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" disabled={busy} className="btn-primary flex-1">
                {busy ? "Saving..." : "Save Order"}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!viewing} onClose={() => setViewing(null)} wide>
        {viewing && (
          <div className="pt-2">
            <OrderDetailsView order={viewing} />
          </div>
        )}
      </Modal>
      {confirmDialog}
    </AdminShell>
  );
}
