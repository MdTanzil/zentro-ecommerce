"use client";

import { FormEvent, useEffect, useState } from "react";
import { DashboardShell } from "@/components/dashboard-shell";
import { PasswordInput } from "@/components/auth-card";
import { useConfirm } from "@/components/confirm-dialog";
import { useShop } from "@/components/store-context";

export default function SettingsPage() {
  const { user, setUser, toast } = useShop();
  const [confirm, confirmDialog] = useConfirm();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    if (user) { setName(user.name); setPhone(user.phone || ""); }
  }, [user]);

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault();
    const ok = await confirm({
      title: "Save your information?",
      lines: [`Name: ${name}`, `Phone: ${phone || "(not set)"}`],
      confirmLabel: "Save Changes",
    });
    if (!ok) return;
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account/profile", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone }),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Could not save profile."); return; }
      setUser(data.user);
      toast("Account settings saved.");
    } finally {
      setSavingProfile(false);
    }
  };

  const savePassword = async (e: FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) { toast("New passwords do not match."); return; }
    const ok = await confirm({
      title: "Change your password?",
      message: "You will need the new password the next time you sign in.",
      confirmLabel: "Change Password",
    });
    if (!ok) return;
    setSavingPassword(true);
    try {
      const res = await fetch("/api/account/password", {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = await res.json();
      toast(res.ok ? data.message : data.error || "Could not change password.");
      if (res.ok) { setCurrentPassword(""); setNewPassword(""); setConfirmPassword(""); }
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <DashboardShell title="Setting">
      <h1 className="text-xl font-semibold">Setting</h1>

      <form onSubmit={saveProfile} className="card mt-6 p-5 sm:p-6">
        <h2 className="text-sm font-bold uppercase tracking-wide">Account Setting</h2>
        <div className="mt-5 flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full text-2xl font-bold text-white" style={{ backgroundColor: user?.avatarColor }}>
            {user?.name.charAt(0)}
          </span>
          <div>
            <p className="font-semibold">{user?.name}</p>
            <p className="text-sm text-ink-600">{user?.email}</p>
            <span className="badge mt-1 bg-secondary-50 text-secondary-600">{user?.role}</span>
          </div>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="name">Full Name</label>
            <input id="name" required value={name} onChange={(e) => setName(e.target.value)} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="phone">Phone Number</label>
            <input id="phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="input" placeholder="+8801XXXXXXXXX" />
          </div>
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" value={user?.email || ""} disabled className="input bg-ink-50 text-ink-500" />
          </div>
          <div>
            <label className="label" htmlFor="country">Country / Region</label>
            <select id="country" className="input" defaultValue="Bangladesh"><option>Bangladesh</option></select>
          </div>
        </div>
        <button type="submit" disabled={savingProfile} className="btn-primary mt-5">
          {savingProfile ? "Saving..." : "Save Changes"}
        </button>
      </form>

      <form onSubmit={savePassword} className="card mt-6 p-5 sm:p-6">
        <h2 className="text-sm font-bold uppercase tracking-wide">Change Password</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <PasswordInput id="current" label="Current Password" value={currentPassword} onChange={setCurrentPassword} />
          <PasswordInput id="new" label="New Password" value={newPassword} onChange={setNewPassword} />
          <PasswordInput id="confirm" label="Confirm Password" value={confirmPassword} onChange={setConfirmPassword} />
        </div>
        <button type="submit" disabled={savingPassword} className="btn-primary mt-5">
          {savingPassword ? "Changing..." : "Change Password"}
        </button>
      </form>
      {confirmDialog}
    </DashboardShell>
  );
}
