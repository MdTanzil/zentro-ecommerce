"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Star } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { OrderDetailsView } from "@/components/order-view";
import { RatingModal } from "@/components/product-detail";
import { useShop } from "@/components/store-context";
import type { Order } from "@/lib/types";

export default function DashboardOrderDetailPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = use(params);
  const { toast } = useShop();
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState("");
  const [ratingItem, setRatingItem] = useState<{ productId: string; name: string } | null>(null);

  useEffect(() => {
    fetch(`/api/account/orders?number=${encodeURIComponent(number)}`)
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) setError(d.error || "Order not found.");
        else setOrder(d.order);
      })
      .catch(() => setError("Could not load this order."));
  }, [number]);

  const submitRating = async (rating: number, comment: string) => {
    if (!ratingItem) return;
    const res = await fetch("/api/reviews", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: ratingItem.productId, rating, comment }),
    });
    const data = await res.json();
    toast(res.ok ? "Thank you! Your review has been published." : data.error || "Could not submit review.");
    if (res.ok) setRatingItem(null);
  };

  return (
    <DashboardShell title="Order Detail">
      <Link href="/dashboard/orders" className="flex items-center gap-1.5 text-sm font-medium text-secondary-500 hover:underline">
        <ArrowLeft size={15} /> Back to Order History
      </Link>
      <div className="mt-4">
        {error && <p className="rounded-sm bg-danger-50 px-4 py-3 text-sm text-red-600">{error}</p>}
        {!order && !error && <p className="text-ink-600">Loading order...</p>}
        {order && (
          <>
            <OrderDetailsView order={order} />
            {order.status === "DELIVERED" && (
              <div className="card mt-6 p-5">
                <h3 className="font-semibold">Rate Your Products</h3>
                <div className="mt-3 space-y-2">
                  {order.items.map((item) => (
                    <div key={item.productId} className="flex flex-wrap items-center justify-between gap-3 rounded-sm bg-ink-50 px-4 py-3">
                      <span className="line-clamp-1 text-sm font-medium">{item.name}</span>
                      <button className="btn-outline" onClick={() => setRatingItem({ productId: item.productId, name: item.name })}>
                        <Star size={14} /> Give a Rating
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
      <RatingModal
        open={!!ratingItem}
        onClose={() => setRatingItem(null)}
        productName={ratingItem?.name ?? ""}
        onSubmit={submitRating}
      />
    </DashboardShell>
  );
}
