"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, Banknote, Package, ShoppingBag, Users } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { StatusPill } from "@/components/ui";
import { formatBDT, formatDate } from "@/lib/utils";
import type { Order, Product } from "@/lib/types";

interface Stats {
  revenue: number; orders: number; pendingOrders: number;
  products: number; customers: number; lowStock: number;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [topProducts, setTopProducts] = useState<Product[]>([]);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((r) => r.json())
      .then((d) => {
        setStats(d.stats ?? null);
        setRecentOrders(d.recentOrders ?? []);
        setTopProducts(d.topProducts ?? []);
      })
      .catch(() => {});
  }, []);

  const cards = stats ? [
    { icon: Banknote, label: "Total Revenue", value: formatBDT(stats.revenue), color: "bg-success-50 text-green-700" },
    { icon: Package, label: "Total Orders", value: stats.orders, color: "bg-secondary-50 text-secondary-600" },
    { icon: AlertTriangle, label: "Pending Orders", value: stats.pendingOrders, color: "bg-warning-50 text-yellow-700" },
    { icon: ShoppingBag, label: "Products", value: stats.products, color: "bg-primary-50 text-primary-600" },
    { icon: Users, label: "Customers", value: stats.customers, color: "bg-ink-50 text-ink-700" },
    { icon: AlertTriangle, label: "Low Stock (≤5)", value: stats.lowStock, color: "bg-danger-50 text-red-600" },
  ] : [];

  return (
    <AdminShell title="Dashboard">
      <h1 className="text-xl font-semibold">Admin Dashboard</h1>
      <p className="mt-1 text-sm text-ink-600">Store performance at a glance. Manage products, orders, coupons and customers from the sidebar.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="card flex items-center gap-4 p-5">
            <span className={`flex h-12 w-12 items-center justify-center rounded-md ${c.color}`}>
              <c.icon size={22} />
            </span>
            <span>
              <span className="block text-xl font-bold">{c.value}</span>
              <span className="text-sm text-ink-600">{c.label}</span>
            </span>
          </div>
        ))}
        {!stats && <p className="text-ink-600">Loading stats...</p>}
      </div>

      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1fr_340px]">
        <div className="card overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4">
            <h2 className="font-semibold uppercase tracking-wide">Recent Orders</h2>
            <Link href="/admin/orders" className="text-sm font-medium text-secondary-500 hover:underline">Manage Orders →</Link>
          </div>
          <div className="overflow-x-auto">
            <table className="table-base min-w-[560px]">
              <thead><tr><th>Order</th><th>Customer</th><th>Status</th><th>Date</th><th>Total</th></tr></thead>
              <tbody>
                {recentOrders.map((o) => (
                  <tr key={o.id}>
                    <td className="font-medium">#{o.seqId} <span className="text-xs font-normal text-ink-500">{o.number}</span></td>
                    <td>{o.customerName}</td>
                    <td><StatusPill status={o.status} /></td>
                    <td>{formatDate(o.createdAt)}</td>
                    <td className="font-semibold">{formatBDT(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card p-5">
          <h2 className="font-semibold uppercase tracking-wide">Top Selling</h2>
          <div className="mt-4 space-y-3">
            {topProducts.map((p) => (
              <div key={p.id} className="flex items-center gap-3">
                <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-sm bg-ink-50">
                  <Image src={p.images[0]} alt="" fill sizes="48px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <Link href={`/product/${p.slug}`} className="line-clamp-1 text-sm font-medium hover:text-secondary-500">{p.name}</Link>
                  <span className="text-xs text-ink-600">{p.sold.toLocaleString()} sold · {p.stock} in stock</span>
                </span>
                <span className="text-sm font-semibold text-secondary-500">{formatBDT(p.price)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
