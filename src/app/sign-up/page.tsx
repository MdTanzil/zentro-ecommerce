"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AuthShell, AuthTabs, PasswordInput, SocialButtons } from "@/components/auth-card";
import { useShop } from "@/components/store-context";

export default function SignUpPage() {
  const router = useRouter();
  const { setUser, toast } = useShop();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) { setError("Passwords do not match."); return; }
    if (!agree) { setError("Please agree to the Terms of Condition and Privacy Policy."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Sign up failed."); return; }
      setUser(data.user);
      toast("Account created. Please verify your email.");
      router.push(`/verify-email?email=${encodeURIComponent(email)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell crumb="Sign Up">
      <AuthTabs active="sign-up" />
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="name">Name</label>
          <input id="name" required value={name} onChange={(e) => setName(e.target.value)}
            className="input" placeholder="Your full name" />
        </div>
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="input" placeholder="you@example.com" />
        </div>
        <PasswordInput id="password" label="Password" value={password} onChange={setPassword} placeholder="At least 6 characters" />
        <PasswordInput id="confirm" label="Confirm Password" value={confirm} onChange={setConfirm} />
        <label className="flex cursor-pointer items-start gap-2 text-sm text-ink-600">
          <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 accent-primary-500" />
          Are you agree to Zentro Terms of Condition and Privacy Policy.
        </label>
        {error && <p className="rounded-sm bg-danger-50 px-3 py-2.5 text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full py-3">
          {busy ? "Creating Account..." : <>Sign Up <ArrowRight size={15} /></>}
        </button>
      </form>
      <SocialButtons />
    </AuthShell>
  );
}
