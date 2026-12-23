"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { OrderDetailsView } from "@/components/order-view";
import { Modal, StatusPill } from "@/components/ui";
import { useShop } from "@/components/store-context";
import { formatBDT, formatDate } from "@/lib/utils";
import type { Order, OrderStatus } from "@/lib/types";

const STATUSES: OrderStatus[] = ["PENDING", "CONFIRMED", "PACKAGING", "ON_THE_ROAD", "DELIVERED", "CANCELLED"];

export default function AdminOrdersPage() {
  const { toast } = useShop();
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [viewing, setViewing] = useState<Order | null>(null);

  const load = () => {
    fetch("/api/admin/orders").then((r) => r.json()).then((d) => setOrders(d.orders ?? [])).catch(() => {});
  };
  useEffect(load, []);

  const filtered = useMemo(() => orders.filter((o) => {
    if (statusFilter && o.status !== statusFilter) return false;
    const q = search.toLowerCase();
    return !q || `${o.number} ${o.customerName} ${o.email} ${o.phone}`.toLowerCase().includes(q);
  }), [orders, search, statusFilter]);

  const update = async (number: string, patch: { status?: OrderStatus; paymentStatus?: string }) => {
    const res = await fetch("/api/admin/orders", {
      method: "PUT", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ number, ...patch }),
    });
    const data = await res.json();
    if (!res.ok) { toast(data.error || "Update failed."); return; }
    toast(`Order #${number} updated.`);
    setOrders((prev) => prev.map((o) => (o.number === number ? data.order : o)));
    if (viewing?.number === number) setViewing(data.order);
  };

  return (
    <AdminShell title="Orders">
      <h1 className="text-xl font-semibold">Orders ({orders.length})</h1>
      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <div className="relative max-w-md flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order, customer, phone..." className="input pl-9" aria-label="Search orders" />
        </div>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}
          className="input sm:w-52" aria-label="Filter by status">
          <option value="">All Statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
        </select>
      </div>

      <div className="card mt-5 overflow-x-auto">
        <table className="table-base min-w-[900px]">
          <thead>
            <tr><th>Order</th><th>Customer</th><th>Payment</th><th>Date</th><th>Total</th><th>Status</th><th>Update Status</th></tr>
          </thead>
          <tbody>
            {filtered.map((o) => (
              <tr key={o.id}>
                <td>
                  <button onClick={() => setViewing(o)} className="font-semibold text-secondary-500 hover:underline">#{o.number}</button>
                  <span className="block text-xs text-ink-500">{o.items.reduce((s, i) => s + i.quantity, 0)} items</span>
                </td>
                <td>
                  <span className="font-medium">{o.customerName}</span>
                  <span className="block text-xs text-ink-500">{o.phone} · {o.city}</span>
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
                    onChange={(e) => update(o.number, { status: e.target.value as OrderStatus })}
                    className="rounded-sm border border-ink-100 px-2 py-1.5 text-sm outline-none focus:border-secondary-500"
                    aria-label={`Update status for order ${o.number}`}
                  >
                    {STATUSES.map((s) => <option key={s} value={s}>{s.replaceAll("_", " ")}</option>)}
                  </select>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="py-8 text-center text-ink-600">No orders match your search.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      <Modal open={!!viewing} onClose={() => setViewing(null)} wide>
        {viewing && (
          <div className="pt-2">
            <OrderDetailsView order={viewing} />
          </div>
        )}
      </Modal>
    </AdminShell>
  );
}
