"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ArrowRight, CheckCircle2, LayoutDashboard } from "lucide-react";
import { Breadcrumb } from "@/components/footer";

function SuccessInner() {
  const params = useSearchParams();
  const id = params.get("id") || "";
  const number = params.get("number") || "";
  const email = params.get("email") || "";
  return (
    <>
      <Breadcrumb items={[{ label: "Checkout", href: "/checkout" }, { label: "Success" }]} />
      <div className="container-x flex flex-col items-center py-16 text-center">
        <CheckCircle2 size={72} strokeWidth={1.4} className="text-success-500" />
        <h1 className="mt-5 text-2xl font-semibold sm:text-3xl">Your order is successfully placed</h1>
        <p className="mt-3 max-w-md text-ink-600">
          Thank you for shopping with Zentro. Your order ID is{" "}
          <strong className="text-ink-900">#{id}</strong>
          {number && <> (tracking code <strong className="text-ink-900">{number}</strong>)</>}. We will call you shortly to confirm delivery.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/dashboard" className="btn-outline"><LayoutDashboard size={15} /> Go to Dashboard</Link>
          <Link
            href={`/track-order?number=${encodeURIComponent(number)}&email=${encodeURIComponent(email)}`}
            className="btn-primary"
          >
            View Order <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="container-x py-16 text-center text-ink-600">Loading...</div>}>
      <SuccessInner />
    </Suspense>
  );
}
