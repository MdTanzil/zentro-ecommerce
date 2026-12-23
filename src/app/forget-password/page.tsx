"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AuthShell } from "@/components/auth-card";
import { useShop } from "@/components/store-context";

export default function ForgetPasswordPage() {
  const router = useRouter();
  const { toast } = useShop();
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/forgot", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Something went wrong."); return; }
      toast(`Verification code sent. Demo code: ${data.demoCode}`);
      router.push(`/reset-password?email=${encodeURIComponent(email)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell crumb="Forget Password">
      <h1 className="text-center text-xl font-semibold">Forget Password</h1>
      <p className="mt-2 text-center text-sm text-ink-600">
        Enter the email address associated with your Zentro account and we will send a verification code.
      </p>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="input" placeholder="you@example.com" />
        </div>
        {error && <p className="rounded-sm bg-danger-50 px-3 py-2.5 text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full py-3">
          {busy ? "Sending..." : <>Send Code <ArrowRight size={15} /></>}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-ink-600">
        Already have account? <Link href="/sign-in" className="font-medium text-secondary-500 hover:underline">Sign In</Link>
      </p>
      <p className="mt-1 text-center text-sm text-ink-600">
        Don&apos;t have account? <Link href="/sign-up" className="font-medium text-secondary-500 hover:underline">Sign Up</Link>
      </p>
    </AuthShell>
  );
}
