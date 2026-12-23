"use client";

import { FormEvent, useEffect, useState } from "react";
import { CreditCard, Pencil, Plus, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Modal } from "@/components/ui";
import { useShop } from "@/components/store-context";
import type { Address } from "@/lib/types";

interface SavedCard { id: string; brand: string; last4: string; balance: string }

const initialCards: SavedCard[] = [
  { id: "card1", brand: "VISA", last4: "4242", balance: "৳84,500" },
  { id: "card2", brand: "Mastercard", last4: "8810", balance: "৳32,750" },
];

export default function CardsAddressPage() {
  const { toast } = useShop();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [cards, setCards] = useState<SavedCard[]>(initialCards);
  const [addressModal, setAddressModal] = useState<Partial<Address> | null>(null);
  const [cardModal, setCardModal] = useState<SavedCard | null>(null);
  const [busy, setBusy] = useState(false);

  const load = () => {
    fetch("/api/account/addresses").then((r) => r.json()).then((d) => setAddresses(d.addresses ?? [])).catch(() => {});
  };
  useEffect(load, []);

  const saveAddress = async (e: FormEvent) => {
    e.preventDefault();
    if (!addressModal) return;
    setBusy(true);
    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addressModal),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Could not save address."); return; }
      toast("Address saved.");
      setAddressModal(null);
      load();
    } finally {
      setBusy(false);
    }
  };

  const deleteAddress = async (id: string) => {
    const res = await fetch(`/api/account/addresses?id=${id}`, { method: "DELETE" });
    if (res.ok) { toast("Address deleted."); load(); }
  };

  return (
    <DashboardShell title="Cards & Address">
      <h1 className="text-xl font-semibold">Cards &amp; Address</h1>

      <h2 className="mt-6 text-sm font-bold uppercase tracking-wide">Payment Options</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {cards.map((card) => (
          <div key={card.id} className="rounded-md bg-gradient-to-br from-secondary-600 to-secondary-800 p-5 text-white">
            <div className="flex items-start justify-between">
              <span className="text-lg font-extrabold italic">{card.brand}</span>
              <span className="flex gap-2">
                <button aria-label="Edit card" onClick={() => setCardModal(card)} className="rounded-full bg-white/15 p-1.5 hover:bg-white/25"><Pencil size={13} /></button>
                <button aria-label="Delete card" onClick={() => { setCards(cards.filter((c) => c.id !== card.id)); toast("Card removed."); }} className="rounded-full bg-white/15 p-1.5 hover:bg-white/25"><Trash2 size={13} /></button>
              </span>
            </div>
            <p className="mt-6 tracking-[0.2em]">•••• •••• •••• {card.last4}</p>
            <p className="mt-3 text-sm text-white/75">Balance <span className="font-semibold text-white">{card.balance}</span></p>
          </div>
        ))}
        <button
          onClick={() => setCardModal({ id: `card-${Date.now()}`, brand: "VISA", last4: "0000", balance: "৳0" })}
          className="flex min-h-[150px] flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-ink-100 text-ink-600 transition hover:border-primary-500 hover:text-primary-600"
        >
          <Plus size={22} /> Add Card
        </button>
      </div>

      <h2 className="mt-8 text-sm font-bold uppercase tracking-wide">Billing Addresses</h2>
      <div className="mt-3 grid gap-4 sm:grid-cols-2">
        {addresses.map((a) => (
          <div key={a.id} className="card p-5">
            <div className="flex items-start justify-between">
              <h3 className="font-semibold">{a.label} {a.isDefault && <span className="badge ml-1 bg-success-50 text-green-700">Default</span>}</h3>
              <span className="flex gap-1">
                <button aria-label="Edit address" onClick={() => setAddressModal(a)} className="rounded-full p-1.5 text-ink-500 hover:bg-ink-50 hover:text-primary-600"><Pencil size={15} /></button>
                <button aria-label="Delete address" onClick={() => deleteAddress(a.id)} className="rounded-full p-1.5 text-ink-500 hover:bg-danger-50 hover:text-danger-500"><Trash2 size={15} /></button>
              </span>
            </div>
            <p className="mt-2 font-medium">{a.name}</p>
            <p className="text-sm text-ink-600">{a.address}, {a.area}, {a.city} {a.postalCode}</p>
            <p className="mt-1 text-sm text-ink-600">Phone: {a.phone}</p>
          </div>
        ))}
        <button
          onClick={() => setAddressModal({ label: "Home", name: "", phone: "", address: "", city: "Dhaka", area: "", postalCode: "", isDefault: false })}
          className="flex min-h-[150px] flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-ink-100 text-ink-600 transition hover:border-primary-500 hover:text-primary-600"
        >
          <Plus size={22} /> Add Address
        </button>
      </div>

      <Modal open={!!addressModal} onClose={() => setAddressModal(null)}>
        {addressModal && (
          <form onSubmit={saveAddress}>
            <h3 className="text-lg font-semibold">{addressModal.id ? "Edit Address" : "Add Address"}</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Label</label>
                <input className="input" value={addressModal.label || ""} onChange={(e) => setAddressModal({ ...addressModal, label: e.target.value })} placeholder="Home / Office" />
              </div>
              <div>
                <label className="label">Full Name</label>
                <input className="input" required value={addressModal.name || ""} onChange={(e) => setAddressModal({ ...addressModal, name: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Address</label>
                <input className="input" required value={addressModal.address || ""} onChange={(e) => setAddressModal({ ...addressModal, address: e.target.value })} />
              </div>
              <div>
                <label className="label">City</label>
                <input className="input" required value={addressModal.city || ""} onChange={(e) => setAddressModal({ ...addressModal, city: e.target.value })} />
              </div>
              <div>
                <label className="label">Area</label>
                <input className="input" value={addressModal.area || ""} onChange={(e) => setAddressModal({ ...addressModal, area: e.target.value })} />
              </div>
              <div>
                <label className="label">Phone</label>
                <input className="input" value={addressModal.phone || ""} onChange={(e) => setAddressModal({ ...addressModal, phone: e.target.value })} />
              </div>
              <div>
                <label className="label">Zip Code</label>
                <input className="input" value={addressModal.postalCode || ""} onChange={(e) => setAddressModal({ ...addressModal, postalCode: e.target.value })} />
              </div>
            </div>
            <label className="mt-4 flex cursor-pointer items-center gap-2 text-sm font-medium">
              <input type="checkbox" checked={!!addressModal.isDefault}
                onChange={(e) => setAddressModal({ ...addressModal, isDefault: e.target.checked })} className="accent-primary-500" />
              Set as default address
            </label>
            <div className="mt-5 flex gap-3">
              <button type="button" className="btn-outline-gray flex-1" onClick={() => setAddressModal(null)}>Cancel</button>
              <button type="submit" disabled={busy} className="btn-primary flex-1">{busy ? "Saving..." : "Save Address"}</button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!cardModal} onClose={() => setCardModal(null)}>
        {cardModal && (
          <form onSubmit={(e) => {
            e.preventDefault();
            setCards((prev) => prev.some((c) => c.id === cardModal.id)
              ? prev.map((c) => (c.id === cardModal.id ? cardModal : c))
              : [...prev, cardModal]);
            toast("Card saved (demo only, no real card is stored).");
            setCardModal(null);
          }}>
            <h3 className="flex items-center gap-2 text-lg font-semibold"><CreditCard size={19} /> Edit Card</h3>
            <div className="mt-4 space-y-4">
              <div>
                <label className="label">Card Brand</label>
                <select className="input" value={cardModal.brand} onChange={(e) => setCardModal({ ...cardModal, brand: e.target.value })}>
                  <option>VISA</option><option>Mastercard</option><option>Amex</option>
                </select>
              </div>
              <div>
                <label className="label">Card Number</label>
                <input className="input" inputMode="numeric" placeholder="4242 4242 4242 4242"
                  onChange={(e) => setCardModal({ ...cardModal, last4: e.target.value.replace(/\D/g, "").slice(-4) || "0000" })} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label">Expire Date</label>
                  <input className="input" placeholder="MM/YY" />
                </div>
                <div>
                  <label className="label">CVC</label>
                  <input className="input" inputMode="numeric" placeholder="123" />
                </div>
              </div>
            </div>
            <div className="mt-5 flex gap-3">
              <button type="button" className="btn-outline-gray flex-1" onClick={() => setCardModal(null)}>Cancel</button>
              <button type="submit" className="btn-primary flex-1">Save Changes</button>
            </div>
          </form>
        )}
      </Modal>
    </DashboardShell>
  );
}
