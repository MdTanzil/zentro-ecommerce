"use client";

import { FormEvent, Suspense, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { AuthShell } from "@/components/auth-card";
import { useShop } from "@/components/store-context";

function VerifyInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { toast } = useShop();
  const email = params.get("email") || "your email";
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const setDigit = (i: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[i] = digit;
    setDigits(next);
    if (digit && i < 5) inputs.current[i + 1]?.focus();
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: digits.join("") }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Verification failed."); return; }
      toast(data.message);
      router.push("/dashboard");
    } finally {
      setBusy(false);
    }
  };

  return (
    <AuthShell crumb="Email Verification">
      <h1 className="text-center text-xl font-semibold">Verify Your Email</h1>
      <p className="mt-2 text-center text-sm leading-relaxed text-ink-600">
        We have sent a verification code to <strong className="text-ink-900">{email}</strong>.
        Enter the 6-digit code below. Demo code: <strong>123456</strong>
      </p>
      <form onSubmit={submit} className="mt-6">
        <div className="flex justify-between gap-2">
          {digits.map((digit, i) => (
            <input
              key={i}
              ref={(el) => { inputs.current[i] = el; }}
              value={digit}
              onChange={(e) => setDigit(i, e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Backspace" && !digits[i] && i > 0) inputs.current[i - 1]?.focus();
              }}
              inputMode="numeric" maxLength={1} required
              aria-label={`Digit ${i + 1}`}
              className="h-14 w-full rounded-sm border border-ink-100 text-center text-xl font-bold outline-none transition focus:border-secondary-500 focus:ring-2 focus:ring-secondary-100"
            />
          ))}
        </div>
        {error && <p className="mt-4 rounded-sm bg-danger-50 px-3 py-2.5 text-sm text-red-600">{error}</p>}
        <button type="submit" disabled={busy || digits.some((d) => !d)} className="btn-primary mt-5 w-full py-3">
          {busy ? "Verifying..." : <>Verify Me <ArrowRight size={15} /></>}
        </button>
      </form>
      <p className="mt-5 text-center text-sm text-ink-600">
        Didn&apos;t receive code?{" "}
        <button className="font-medium text-secondary-500 hover:underline"
          onClick={() => toast("A new code has been sent. Demo code: 123456")}>
          Resend
        </button>
      </p>
    </AuthShell>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="container-x py-16 text-center text-ink-600">Loading...</div>}>
      <VerifyInner />
    </Suspense>
  );
}
