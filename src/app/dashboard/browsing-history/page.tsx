"use client";

import Link from "next/link";
import { History, Trash2 } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { ProductCard } from "@/components/product-card";
import { EmptyState } from "@/components/ui";
import { useProductsBySlugs } from "@/components/product-list-page";
import { useShop } from "@/components/store-context";

export default function BrowsingHistoryPage() {
  const { recent, toast } = useShop();
  const { products, loading } = useProductsBySlugs(recent);

  const clear = () => {
    localStorage.removeItem("zentro-recent");
    toast("Browsing history cleared. Refresh to see the change.");
  };

  return (
    <DashboardShell title="Browsing History">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Browsing History</h1>
        {products.length > 0 && (
          <button onClick={clear} className="flex items-center gap-1.5 text-sm font-medium text-danger-500 hover:underline">
            <Trash2 size={15} /> Clear History
          </button>
        )}
      </div>
      {loading ? (
        <p className="mt-6 text-ink-600">Loading history...</p>
      ) : products.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="No browsing history yet"
            body="Products you view will appear here so you can find them again quickly."
            action={<Link href="/shop" className="btn-primary"><History size={15} /> Browse Products</Link>}
          />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </DashboardShell>
  );
}
