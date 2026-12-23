"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { Breadcrumb } from "./footer";
import { cn } from "@/lib/utils";
import { useShop } from "./store-context";

export function AuthShell({ crumb, children }: { crumb: string; children: ReactNode }) {
  return (
    <>
      <Breadcrumb items={[{ label: crumb }]} />
      <div className="bg-ink-50/60 py-10 lg:py-14">
        <div className="mx-auto w-full max-w-md px-4">
          <div className="rounded-md border border-ink-100 bg-white p-6 shadow-card sm:p-8">{children}</div>
        </div>
      </div>
    </>
  );
}

export function AuthTabs({ active }: { active: "sign-in" | "sign-up" }) {
  return (
    <div className="flex border-b border-ink-100">
      {[
        { id: "sign-in", label: "Sign In", href: "/sign-in" },
        { id: "sign-up", label: "Sign Up", href: "/sign-up" },
      ].map((tab) => (
        <Link
          key={tab.id} href={tab.href}
          className={cn(
            "flex-1 border-b-2 pb-3 text-center font-semibold transition",
            active === tab.id ? "border-primary-500 text-ink-900" : "border-transparent text-ink-500 hover:text-ink-900"
          )}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}

export function PasswordInput({
  id, label, value, onChange, placeholder = "••••••••",
}: {
  id: string; label: string; value: string;
  onChange: (v: string) => void; placeholder?: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="label" htmlFor={id}>{label}</label>
      <div className="relative">
        <input
          id={id} type={show ? "text" : "password"} required value={value}
          onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
          className="input pr-11"
        />
        <button type="button" aria-label={show ? "Hide password" : "Show password"}
          onClick={() => setShow(!show)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-900">
          {show ? <EyeOff size={17} /> : <Eye size={17} />}
        </button>
      </div>
    </div>
  );
}

export function SocialButtons() {
  const { toast } = useShop();
  const soon = () => toast("Social login will be enabled with real OAuth credentials.");
  return (
    <>
      <div className="my-5 flex items-center gap-3 text-sm text-ink-400">
        <span className="h-px flex-1 bg-ink-100" /> or <span className="h-px flex-1 bg-ink-100" />
      </div>
      <div className="space-y-3">
        <button type="button" onClick={soon} className="btn-outline-gray w-full">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white font-extrabold text-secondary-500">G</span>
          Login with Google
        </button>
        <button type="button" onClick={soon} className="btn-outline-gray w-full">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-ink-900 text-[11px] font-extrabold text-white"></span>
          Login with Apple
        </button>
      </div>
    </>
  );
}
