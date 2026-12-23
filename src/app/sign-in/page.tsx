"use client";

import { FormEvent, Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AuthShell, AuthTabs, PasswordInput, SocialButtons } from "@/components/auth-card";
import { useShop } from "@/components/store-context";

function SignInInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { setUser, toast } = useShop();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Sign in failed."); return; }
      setUser(data.user);
      toast(`Welcome back, ${data.user.name.split(" ")[0]}!`);
      router.push(params.get("next") || (data.user.role === "ADMIN" ? "/admin" : "/dashboard"));
    } finally {
      setBusy(false);
    }
  };

  const demo = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  return (
    <AuthShell crumb="Sign In">
      <AuthTabs active="sign-in" />
      <form onSubmit={submit} className="mt-6 space-y-4">
        <div>
          <label className="label" htmlFor="email">Email</label>
          <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            className="input" placeholder="you@example.com" />
        </div>
        <PasswordInput id="password" label="Password" value={password} onChange={setPassword} />
        <div className="flex justify-end">
          <Link href="/forget-password" className="text-sm font-medium text-secondary-500 hover:underline">
            Forget Password
          </Link>
        </div>
        {error && <p className="rounded-sm bg-danger-50 px-3 py-2.5 text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy} className="btn-primary w-full py-3">
          {busy ? "Signing In..." : <>Sign In <ArrowRight size={15} /></>}
        </button>
      </form>
      <div className="mt-4 rounded-sm bg-ink-50 p-3 text-center text-xs text-ink-600">
        Demo accounts:{" "}
        <button className="font-semibold text-secondary-500 hover:underline" onClick={() => demo("customer@zentro.com.bd", "customer123")}>
          Customer
        </button>
        {" · "}
        <button className="font-semibold text-secondary-500 hover:underline" onClick={() => demo("admin@zentro.com.bd", "admin123")}>
          Admin
        </button>
        <span className="mt-1 block">customer@zentro.com.bd / customer123 · admin@zentro.com.bd / admin123</span>
      </div>
      <SocialButtons />
    </AuthShell>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="container-x py-16 text-center text-ink-600">Loading...</div>}>
      <SignInInner />
    </Suspense>
  );
}
