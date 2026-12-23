"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Clock, Package } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { StatusPill } from "@/components/ui";
import { useShop } from "@/components/store-context";
import { formatBDT, formatDate } from "@/lib/utils";
import type { Address, Order } from "@/lib/types";

export default function DashboardPage() {
  const { user } = useShop();
  const [orders, setOrders] = useState<Order[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);

  useEffect(() => {
    fetch("/api/account/orders").then((r) => r.json()).then((d) => setOrders(d.orders ?? [])).catch(() => {});
    fetch("/api/account/addresses").then((r) => r.json()).then((d) => setAddresses(d.addresses ?? [])).catch(() => {});
  }, []);

  const billing = addresses.find((a) => a.isDefault) || addresses[0];
  const stats = [
    { icon: Package, label: "Total Orders", value: orders.length, color: "bg-secondary-50 text-secondary-600" },
    { icon: Clock, label: "Pending Orders", value: orders.filter((o) => ["PENDING", "CONFIRMED", "PACKAGING", "ON_THE_ROAD"].includes(o.status)).length, color: "bg-warning-50 text-yellow-700" },
    { icon: CheckCircle2, label: "Completed Orders", value: orders.filter((o) => o.status === "DELIVERED").length, color: "bg-success-50 text-green-700" },
  ];

  return (
    <DashboardShell title="Dashboard">
      <h1 className="text-xl font-semibold">Hello, {user?.name.split(" ")[0]}</h1>
      <p className="mt-1 text-sm text-ink-600">
        From your account dashboard you can check &amp; view your recent orders, manage your shipping and billing addresses and edit your password and account details.
      </p>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h2 className="text-sm font-bold uppercase tracking-wide">Account Info</h2>
          <div className="mt-4 flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full text-lg font-bold text-white" style={{ backgroundColor: user?.avatarColor }}>
              {user?.name.charAt(0)}
            </span>
            <div>
              <p className="font-semibold">{user?.name}</p>
              <p className="text-sm text-ink-600">{user?.email}</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-ink-600">Phone: {user?.phone || "Not added"}</p>
          <Link href="/dashboard/settings" className="btn-outline mt-4">Edit Account</Link>
        </div>
        <div className="card p-5">
          <h2 className="text-sm font-bold uppercase tracking-wide">Billing Address</h2>
          {billing ? (
            <>
              <p className="mt-4 font-semibold">{billing.name}</p>
              <p className="text-sm text-ink-600">{billing.address}, {billing.area}, {billing.city} {billing.postalCode}</p>
              <p className="mt-2 text-sm text-ink-600">Phone: {billing.phone}</p>
            </>
          ) : (
            <p className="mt-4 text-sm text-ink-600">No address saved yet.</p>
          )}
          <Link href="/dashboard/addresses" className="btn-outline mt-4">Edit Address</Link>
        </div>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="card flex items-center gap-4 p-5">
            <span className={`flex h-12 w-12 items-center justify-center rounded-md ${s.color}`}>
              <s.icon size={22} />
            </span>
            <span>
              <span className="block text-2xl font-bold">{String(s.value).padStart(2, "0")}</span>
              <span className="text-sm text-ink-600">{s.label}</span>
            </span>
          </div>
        ))}
      </div>

      <div className="card mt-6 overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4">
          <h2 className="font-semibold uppercase tracking-wide">Recent Order</h2>
          <Link href="/dashboard/orders" className="flex items-center gap-1 text-sm font-medium text-secondary-500 hover:underline">
            View All <ArrowRight size={14} />
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="table-base min-w-[620px]">
            <thead><tr><th>Order ID</th><th>Status</th><th>Date</th><th>Total</th><th>Action</th></tr></thead>
            <tbody>
              {orders.slice(0, 5).map((o) => (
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
              {orders.length === 0 && (
                <tr><td colSpan={5} className="py-8 text-center text-ink-600">No orders yet. <Link href="/shop" className="font-medium text-secondary-500 hover:underline">Start shopping</Link></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardShell>
  );
}
