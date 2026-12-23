"use client";

import { FormEvent, Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AuthShell, PasswordInput } from "@/components/auth-card";
import { useShop } from "@/components/store-context";

function ResetInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useShop();
  const [email, setEmail] = useState(params.get("email") || "");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) { setError("Passwords do not match."); return; }
    setBusy(true);
    try {
      const res = await fetch("/api/auth/reset", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Reset failed."); return; }
      toast(data.message);
      router.push("/sign-in");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell crumb="Reset Password">
      <h1 className="text-center text-xl font-semibold">Reset Password</h1>
      <p className="mt-2 text-center text-sm text-ink-600">
        Enter the 6-digit code sent to your email and choose a new password. Demo code: <strong>123456</strong>
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="input" />
        </div>
        <div>
          <label className="label" htmlFor="code">Verification Code</label>
          <input id="code" required inputMode="numeric" maxLength={6} value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
            className="input text-center text-lg font-bold tracking-[0.4em]" placeholder="------" />
        </div>
        <PasswordInput id="password" label="Password" value={password} onChange={setPassword} />
        <PasswordInput id="confirm" label="Confirm Password" value={confirm} onChange={setConfirm} />
        {error && <p className="rounded-sm bg-danger-50 px-3 py-2.5 text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full py-3">
          {busy ? "Resetting..." : <>Reset Password <ArrowRight size={15} /></>}
        </button>
      </form>
    </AuthShell>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="container-x py-16 text-center text-ink-600">Loading...</div>}>
      <ResetInner />
    </Suspense>
  );
}
