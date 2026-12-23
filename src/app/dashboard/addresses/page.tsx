"use client";

import { FormEvent, useEffect, useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { AddressFields } from "@/components/address-fields";
import { Modal } from "@/components/ui";
import { useConfirm } from "@/components/confirm-dialog";
import { useShop } from "@/components/store-context";
import { emptyBdAddress, isValidBdPhone, zoneLabel, type BdAddress } from "@/lib/bd-address";
import type { Address } from "@/lib/types";

interface AddressForm {
  id?: string;
  label: string;
  name: string;
  phone: string;
  isDefault: boolean;
  delivery: BdAddress;
}

const EMPTY: AddressForm = {
  label: "Home", name: "", phone: "", isDefault: false, delivery: emptyBdAddress,
};

export default function AddressesPage() {
  const { toast } = useShop();
  const [confirm, confirmDialog] = useConfirm();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [editing, setEditing] = useState<AddressForm | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    fetch("/api/account/addresses").then((r) => r.json()).then((d) => setAddresses(d.addresses ?? [])).catch(() => {});
  };
  useEffect(load, []);

  const openEdit = (a: Address) =>
    setEditing({
      id: a.id,
      label: a.label,
      name: a.name,
      phone: a.phone,
      isDefault: a.isDefault,
      delivery: {
        zone: a.zone ?? "INSIDE_DHAKA",
        address: a.address,
        area: a.area,
        district: a.district ?? a.city,
        postalCode: a.postalCode,
      },
    });

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.phone && !isValidBdPhone(editing.phone)) {
      toast("Please enter a valid Bangladeshi mobile number (01XXXXXXXXX).");
      return;
    }
    const d0 = editing.delivery;
    const ok = await confirm({
      title: editing.id ? "Save address changes?" : "Save this address?",
      lines: [
        `${editing.label}: ${editing.name} (${editing.phone})`,
        `${zoneLabel(d0.zone)} — ${d0.address}${d0.zone === "OUTSIDE_DHAKA" && d0.district ? `, ${d0.district}` : d0.area ? `, ${d0.area}` : ""}`,
        ...(editing.isDefault ? ["This will be your default address."] : []),
      ],
      confirmLabel: "Save Address",
    });
    if (!ok) return;
    setBusy(true);
    try {
      const d = editing.delivery;
      const res = await fetch("/api/account/addresses", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          label: editing.label,
          name: editing.name,
          phone: editing.phone,
          isDefault: editing.isDefault,
          address: d.address,
          area: d.area,
          district: d.district,
          zone: d.zone,
          city: d.zone === "INSIDE_DHAKA" ? "Dhaka" : d.district,
          postalCode: d.postalCode,
        }),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Could not save address."); return; }
      toast("Address saved.");
      setEditing(null);
      load();
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id: string) => {
    const addr = addresses.find((a) => a.id === id);
    const ok = await confirm({
      title: "Delete this address?",
      message: "This cannot be undone.",
      lines: addr ? [`${addr.label}: ${addr.name}`, `${zoneLabel(addr.zone)} — ${addr.address}`] : [],
      confirmLabel: "Delete",
      destructive: true,
    });
    if (!ok) return;
    const res = await fetch(`/api/account/addresses?id=${id}`, { method: "DELETE" });
    if (res.ok) { toast("Address deleted."); load(); }
  };

  return (
    <DashboardShell title="Addresses">
      <h1 className="text-xl font-semibold">Addresses</h1>

      <h2 className="mt-6 text-sm font-bold uppercase tracking-wide">Delivery Addresses</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {addresses.map((a) => (
          <div key={a.id} className="card p-5">
            <div className="flex items-start justify-between">
              <h3 className="font-semibold">
                {a.label}{" "}
                {a.isDefault && <span className="badge ml-1 bg-success-50 text-green-700">Default</span>}
                <span className="badge ml-1 bg-secondary-50 text-secondary-600">{zoneLabel(a.zone)}</span>
              </h3>
              <span className="flex gap-1">
                <button aria-label="Edit address" onClick={() => openEdit(a)} className="rounded-full p-1.5 text-ink-500 hover:bg-ink-50 hover:text-primary-600"><Pencil size={15} /></button>
                <button aria-label="Delete address" onClick={() => remove(a.id)} className="rounded-full p-1.5 text-ink-500 hover:bg-danger-50 hover:text-danger-500"><Trash2 size={15} /></button>
              </span>
            </div>
            <p className="mt-2 font-medium">{a.name}</p>
            <p className="text-sm text-ink-600">
              {a.address}, {a.area}, {a.district ?? a.city} {a.postalCode}
            </p>
            <p className="mt-1 text-sm text-ink-600">Phone: {a.phone}</p>
          </div>
        ))}
        <button
          onClick={() => setEditing({ ...EMPTY, delivery: { ...emptyBdAddress } })}
          className="flex min-h-[150px] flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-ink-100 text-ink-600 transition hover:border-primary-500 hover:text-primary-600"
        >
          <Plus size={22} /> Add Address
        </button>
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} wide>
        {editing && (
          <form onSubmit={save}>
            <h3 className="text-lg font-semibold">{editing.id ? "Edit Address" : "Add Address"}</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Label</label>
                <input className="input" value={editing.label}
                  onChange={(e) => setEditing({ ...editing, label: e.target.value })} placeholder="Home / Office" />
              </div>
              <div>
                <label className="label">Full Name</label>
                <input className="input" required value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Phone</label>
                <input className="input" value={editing.phone} placeholder="01XXXXXXXXX" inputMode="tel"
                  onChange={(e) => setEditing({ ...editing, phone: e.target.value })} />
              </div>
            </div>
            <div className="mt-4">
              <AddressFields
                value={editing.delivery}
                onChange={(delivery) => setEditing({ ...editing, delivery })}
                idPrefix="dashboard-address"
              />
            </div>
            <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={editing.isDefault}
                onChange={(e) => setEditing({ ...editing, isDefault: e.target.checked })} className="accent-primary-500" />
              Set as default address
            </label>
            <div className="mt-5 flex gap-3">
              <button type="button" className="btn-outline-gray flex-1" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" disabled={busy} className="btn-primary flex-1">{busy ? "Saving..." : "Save Address"}</button>
            </div>
          </form>
        )}
      </Modal>
      {confirmDialog}
    </DashboardShell>
  );
}
