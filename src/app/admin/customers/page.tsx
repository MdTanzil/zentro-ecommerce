"use client";

import { useEffect, useState } from "react";
import { AdminShell } from "@/components/admin-shell";
import { formatBDT, formatDate } from "@/lib/utils";
import type { PublicUser } from "@/lib/types";

type CustomerRow = PublicUser & { orderCount: number; totalSpent: number };

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);

  useEffect(() => {
    fetch("/api/admin/customers").then((r) => r.json()).then((d) => setCustomers(d.customers ?? [])).catch(() => {});
  }, []);

  return (
    <AdminShell title="Customers">
      <h1 className="text-xl font-semibold">Customers ({customers.length})</h1>
      <div className="card mt-5 overflow-x-auto">
        <table className="table-base min-w-[760px]">
          <thead><tr><th>Customer</th><th>Role</th><th>Phone</th><th>Orders</th><th>Total Spent</th><th>Joined</th></tr></thead>
          <tbody>
            {customers.map((c) => (
              <tr key={c.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full font-bold text-white" style={{ backgroundColor: c.avatarColor }}>
                      {c.name.charAt(0)}
                    </span>
                    <span>
                      <span className="block font-medium">{c.name}</span>
                      <span className="text-xs text-ink-500">{c.email}</span>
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
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  );
}
