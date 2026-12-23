"use client";

import { FormEvent, useEffect, useState } from "react";
import { RotateCcw, Save } from "lucide-react";
import { AdminShell } from "@/components/admin-shell";
import { Modal } from "@/components/ui";
import { useConfirm } from "@/components/confirm-dialog";
import { useShop } from "@/components/store-context";
import { contentGroups, defaultSiteContent, type SiteContent } from "@/lib/site-content";

export default function AdminContentPage() {
  const { toast, refreshContent } = useShop();
  const [confirm, confirmDialog] = useConfirm();
  const [form, setForm] = useState<SiteContent>(defaultSiteContent);
  const [original, setOriginal] = useState<SiteContent>(defaultSiteContent);
  const [busy, setBusy] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    fetch("/api/site-content", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => { if (d.content) { const merged = { ...defaultSiteContent, ...d.content }; setForm(merged); setOriginal(merged); } })
      .catch(() => {});
  }, []);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    const changed = (Object.keys(form) as (keyof SiteContent)[])
      .filter((k) => String(form[k]) !== String(original[k]));
    const ok = await confirm({
      title: "Save site content changes?",
      message: "The new texts will appear on the live storefront immediately.",
      lines: changed.length
        ? changed.slice(0, 8).map((k) => `${k}: "${String(form[k]).slice(0, 60)}"`)
        : ["No fields were changed."],
      confirmLabel: "Save Changes",
    });
    if (!ok) return;
    setBusy(true);
    try {
      const res = await fetch("/api/site-content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Could not save site content."); return; }
      const merged = { ...defaultSiteContent, ...data.content };
      setForm(merged);
      setOriginal(merged);
      await refreshContent();
      toast("Site content saved. The storefront now shows the new texts.");
    } finally {
      setBusy(false);
    }
  };

  const reset = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/site-content", { method: "DELETE" });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Could not reset site content."); return; }
      const merged = { ...defaultSiteContent, ...data.content };
      setForm(merged);
      setOriginal(merged);
      await refreshContent();
      toast("Site content reset to defaults.");
      setConfirmReset(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AdminShell title="Site Content">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">Site Content</h1>
          <p className="mt-1 text-sm text-ink-600">
            Edit the texts shown on the storefront. Changes appear on the live site right after saving.
          </p>
        </div>
        <button type="button" className="btn-outline-gray" onClick={() => setConfirmReset(true)}>
          <RotateCcw size={15} /> Reset to Defaults
        </button>
      </div>

      <form onSubmit={save} className="mt-6 space-y-6">
        {contentGroups.map((group) => (
          <section key={group.title} className="card p-5 sm:p-6">
            <h2 className="font-semibold uppercase tracking-wide">{group.title}</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {group.fields.map((field) => (
                <div key={field.key} className={field.multiline ? "sm:col-span-2" : ""}>
                  <label className="label" htmlFor={`content-${field.key}`}>{field.label}</label>
                  {field.multiline ? (
                    <textarea
                      id={`content-${field.key}`}
                      className="input resize-none"
                      rows={3}
                      value={form[field.key]}
                      onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    />
                  ) : (
                    <input
                      id={`content-${field.key}`}
                      className="input"
                      value={form[field.key]}
                      onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                    />
                  )}
                </div>
              ))}
            </div>
          </section>
        ))}
        <div className="flex justify-end">
          <button type="submit" disabled={busy} className="btn-primary">
            <Save size={15} /> {busy ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)}>
        <h3 className="text-lg font-semibold">Reset site content?</h3>
        <p className="mt-2 text-sm text-ink-600">
          All frontend texts will go back to the original defaults. This cannot be undone.
        </p>
        <div className="mt-5 flex justify-end gap-3">
          <button type="button" className="btn-outline-gray" onClick={() => setConfirmReset(false)}>Cancel</button>
          <button type="button" disabled={busy} className="btn-primary" onClick={reset}>
            <RotateCcw size={15} /> Reset
          </button>
        </div>
      </Modal>
      {confirmDialog}
    </AdminShell>
  );
}
