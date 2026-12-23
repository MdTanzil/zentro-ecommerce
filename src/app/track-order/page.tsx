"use client";

import { FormEvent, Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { Breadcrumb } from "@/components/footer";
import { OrderDetailsView } from "@/components/order-view";
import type { Order } from "@/lib/types";

function TrackInner() {
  const params = useSearchParams();
  const [number, setNumber] = useState(params.get("number") || "");
  const [email, setEmail] = useState(params.get("email") || "");
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const track = useCallback(async (n: string, e: string) => {
    if (!n || !e) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/orders?number=${encodeURIComponent(n)}&email=${encodeURIComponent(e)}`);
      const data = await res.json();
      if (!res.ok) { setOrder(null); setError(data.error || "Order not found."); return; }
      setOrder(data.order);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const n = params.get("number");
    const e = params.get("email");
    if (n && e) track(n, e);
  }, [params, track]);

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    track(number.trim(), email.trim());
  };

  return (
    <>
      <Breadcrumb items={[{ label: "Track Order" }]} />
      <div className="container-x py-8 lg:py-10">
        {!order && (
          <div className="mx-auto max-w-2xl">
            <h1 className="text-2xl font-semibold">Track Order</h1>
            <p className="mt-2 text-ink-600">
              Enter your order ID and the email you used at checkout to see live delivery status.
            </p>
            <form onSubmit={submit} className="card mt-6 p-5 sm:p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label" htmlFor="orderId">Order ID</label>
                  <input id="orderId" required value={number} onChange={(e) => setNumber(e.target.value)}
                    className="input uppercase" placeholder="e.g. 5 or ZNT96459761" />
                </div>
                <div>
                  <label className="label" htmlFor="orderEmail">Order Email</label>
                  <input id="orderEmail" type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                    className="input" placeholder="you@example.com" />
                </div>
              </div>
              {error && <p className="mt-4 rounded-sm bg-danger-50 px-3 py-2.5 text-sm text-red-600">{error}</p>}
              <button type="submit" disabled={loading} className="btn-primary mt-5">
                {loading ? "Tracking..." : <>Track Order <ArrowRight size={15} /></>}
              </button>
              <p className="mt-3 text-xs text-ink-500">
                Demo: try order <strong>ZNT96459761</strong> with email <strong>customer@zentro.com.bd</strong>.
              </p>
            </form>
          </div>
        )}
        {order && (
          <>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-semibold">Order Details</h1>
              <button className="btn-outline-gray" onClick={() => setOrder(null)}>Track Another Order</button>
            </div>
            <OrderDetailsView order={order} />
          </>
        )}
      </div>
    </>
  );
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="container-x py-16 text-center text-ink-600">Loading...</div>}>
      <TrackInner />
    </Suspense>
  );
}
