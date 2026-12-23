"use client";

import { FormEvent, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { Modal } from "@/components/ui";
import { useConfirm } from "@/components/confirm-dialog";
import { useShop } from "@/components/store-context";
import { cn, formatBDT } from "@/lib/utils";
import type { Coupon } from "@/lib/types";

export default function AdminCouponsPage() {
  const { toast } = useShop();
  const [confirm, confirmDialog] = useConfirm();
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [editing, setEditing] = useState<Partial<Coupon> | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    fetch("/api/admin/coupons").then((r) => r.json()).then((d) => setCoupons(d.coupons ?? [])).catch(() => {});
  };
  useEffect(load, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const ok = await confirm({
      title: editing.id ? "Save coupon changes?" : "Create this coupon?",
      lines: [
        `Code: ${editing.code || "(no code)"}`,
        `Discount: ${editing.type === "PERCENT" ? `${editing.value ?? 0}%` : formatBDT(editing.value ?? 0)}`,
        `Minimum order: ${formatBDT(editing.minSubtotal ?? 0)} · ${editing.active ? "Active" : "Inactive"}`,
      ],
      confirmLabel: editing.id ? "Save Changes" : "Create Coupon",
    });
    if (!ok) return;
    setBusy(true);
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editing),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Could not save coupon."); return; }
      toast(editing.id ? "Coupon updated." : "Coupon created.");
      setEditing(null);
      load();
    } finally {
      setBusy(false);
    }
  };

  const remove = async (c: Coupon) => {
    const ok = await confirm({
      title: "Delete this coupon?",
      message: "Customers will no longer be able to use this code. This cannot be undone.",
      lines: [`Coupon: ${c.code}`],
      confirmLabel: "Delete",
      destructive: true,
    });
    if (!ok) return;
    const res = await fetch(`/api/admin/coupons?id=${c.id}`, { method: "DELETE" });
    if (res.ok) { toast("Coupon deleted."); load(); }
  };

  return (
    <AdminShell title="Coupons">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Coupons ({coupons.length})</h1>
        <button className="btn-primary" onClick={() => setEditing({ code: "", type: "PERCENT", value: 10, minSubtotal: 0, active: true, description: "" })}>
          <Plus size={15} /> Add Coupon
        </button>
      </div>

      <div className="card mt-5 overflow-x-auto">
        <table className="table-base min-w-[720px]">
          <thead><tr><th>Code</th><th>Discount</th><th>Minimum Order</th><th>Description</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {coupons.map((c) => (
              <tr key={c.id}>
                <td className="font-bold tracking-wide">{c.code}</td>
                <td>{c.type === "PERCENT" ? `${c.value}% off` : `${formatBDT(c.value)} off`}</td>
                <td>{formatBDT(c.minSubtotal)}</td>
                <td className="text-ink-600">{c.description || "—"}</td>
                <td>
                  <span className={cn("badge", c.active ? "bg-success-50 text-green-700" : "bg-ink-50 text-ink-500")}>
                    {c.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td>
                  <span className="flex gap-1">
                    <button aria-label="Edit coupon" onClick={() => setEditing({ ...c })}
                      className="rounded-full p-2 text-ink-500 transition hover:bg-ink-50 hover:text-primary-600"><Pencil size={15} /></button>
                    <button aria-label="Delete coupon" onClick={() => remove(c)}
                      className="rounded-full p-2 text-ink-500 transition hover:bg-danger-50 hover:text-danger-500"><Trash2 size={15} /></button>
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)}>
        {editing && (
          <form onSubmit={save}>
            <h3 className="text-lg font-semibold">{editing.id ? "Edit Coupon" : "Add Coupon"}</h3>
            <div className="mt-4 space-y-4">
              <div>
                <label className="label">Coupon Code</label>
                <input className="input uppercase" required value={editing.code || ""}
                  onChange={(e) => setEditing({ ...editing, code: e.target.value.toUpperCase() })} placeholder="EID2026" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Type</label>
                  <select className="input" value={editing.type} onChange={(e) => setEditing({ ...editing, type: e.target.value as Coupon["type"] })}>
                    <option value="PERCENT">Percent (%)</option>
                    <option value="FLAT">Flat (BDT)</option>
                  </select>
                </div>
                <div>
                  <label className="label">Value</label>
                  <input className="input" type="number" min={1} required value={editing.value ?? ""}
                    onChange={(e) => setEditing({ ...editing, value: Number(e.target.value) })} />
                </div>
              </div>
              <div>
                <label className="label">Minimum Order (BDT)</label>
                <input className="input" type="number" min={0} value={editing.minSubtotal ?? 0}
                  onChange={(e) => setEditing({ ...editing, minSubtotal: Number(e.target.value) })} />
              </div>
              <div>
                <label className="label">Description</label>
                <input className="input" value={editing.description || ""}
                  onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
              </div>
              <label className="flex cursor-pointer items-center gap-2 text-sm font-medium">
                <input type="checkbox" checked={editing.active !== false}
                  onChange={(e) => setEditing({ ...editing, active: e.target.checked })} className="accent-primary-500" />
                Active
              </label>
            </div>
            <div className="mt-5 flex gap-3">
              <button type="button" className="btn-outline-gray flex-1" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" disabled={busy} className="btn-primary flex-1">{busy ? "Saving..." : "Save Coupon"}</button>
            </div>
          </form>
        )}
      </Modal>
      {confirmDialog}
    </AdminShell>
  );
}
