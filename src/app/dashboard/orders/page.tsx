"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { DashboardShell } from "@/components/dashboard-shell";
import { EmptyState, Pagination, StatusPill } from "@/components/ui";
import { formatBDT, formatDate } from "@/lib/utils";
import type { Order } from "@/lib/types";

const PER_PAGE = 8;

export default function OrderHistoryPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetch("/api/account/orders")
      .then((r) => r.json())
      .then((d) => setOrders(d.orders ?? []))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  const totalPages = Math.max(1, Math.ceil(orders.length / PER_PAGE));
  const pageOrders = orders.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <DashboardShell title="Order History">
      <h1 className="text-xl font-semibold">Order History</h1>
      {loading ? (
        <p className="mt-6 text-ink-600">Loading orders...</p>
      ) : orders.length === 0 ? (
        <div className="mt-6">
          <EmptyState title="No orders yet" body="When you place an order, it will appear here."
            action={<Link href="/shop" className="btn-primary">Start Shopping</Link>} />
        </div>
      ) : (
        <>
          <div className="card mt-6 overflow-x-auto">
            <table className="table-base min-w-[680px]">
              <thead><tr><th>Order ID</th><th>Status</th><th>Date</th><th>Total</th><th>Action</th></tr></thead>
              <tbody>
                {pageOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="font-medium">#{o.seqId}<span className="block text-xs font-normal text-ink-500">{o.number}</span></td>
                    <td><StatusPill status={o.status} /></td>
                    <td>{formatDate(o.createdAt)}</td>
                    <td>{formatBDT(o.total)} ({o.items.reduce((s, i) => s + i.quantity, 0)} Products)</td>
                    <td>
                      <Link href={`/dashboard/orders/${o.number}`} className="font-medium text-secondary-500 hover:underline">
                        View Details →
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-6">
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </div>
        </>
      )}
    </DashboardShell>
  );
}
