"use client";

import Image from "next/image";
import Link from "next/link";
import { GitCompareArrows, Heart, ShoppingCart, X } from "lucide-react";
import { Breadcrumb } from "@/components/footer";
import { EmptyState, Price, Stars } from "@/components/ui";
import { useProductsByIds } from "@/components/product-list-page";
import { useShop } from "@/components/store-context";
import { cn } from "@/lib/utils";
import type { Product } from "@/lib/types";

export default function ComparePage() {
  const { compare, toggleCompare, toggleWishlist, addToCart } = useShop();
  const { products, loading } = useProductsByIds(compare);

  const rows: { label: string; render: (p: Product) => React.ReactNode }[] = [
    {
      label: "Customer feedback",
      render: (p) => (
        <span className="flex items-center gap-2">
          <Stars value={p.rating} size={13} />
          <span className="text-ink-600">({p.reviewCount.toLocaleString()})</span>
        </span>
      ),
    },
    { label: "Price", render: (p) => <Price price={p.price} oldPrice={p.oldPrice} /> },
    { label: "Sold by", render: () => "Zentro Official Store" },
    { label: "Brand", render: (p) => p.brand },
    { label: "Model", render: (p) => p.sku },
    {
      label: "Stock status",
      render: (p) => p.stock > 0
        ? <span className="badge bg-success-50 text-green-700">In Stock</span>
        : <span className="badge bg-danger-50 text-red-600">Out of Stock</span>,
    },
    { label: "Category", render: (p) => <span className="capitalize">{p.category.replaceAll("-", " ")}</span> },
    { label: "Sizes", render: (p) => p.sizes.join(", ") || "—" },
    { label: "Sold", render: (p) => `${p.sold.toLocaleString()} units` },
  ];

  return (
    <>
      <Breadcrumb items={[{ label: "Compare" }]} />
      <div className="container-x py-8 lg:py-10">
        <h1 className="text-2xl font-semibold">Compare Products</h1>
        {loading ? (
          <p className="mt-6 text-ink-600">Loading comparison...</p>
        ) : products.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              title="Nothing to compare yet"
              body="Add up to 3 products with the compare icon and see them side by side here."
              action={<Link href="/shop" className="btn-primary"><GitCompareArrows size={15} /> Browse Products</Link>}
            />
          </div>
        ) : (
          <div className="card mt-6 overflow-x-auto">
            <table className="table-base min-w-[720px]">
              <thead>
                <tr>
                  <th className="w-44">Product</th>
                  {products.map((p) => (
                    <th key={p.id} className="normal-case tracking-normal">
                      <div className="relative">
                        <button aria-label="Remove from compare" title="Remove from compare" onClick={() => toggleCompare(p)}
                          className="absolute right-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-full border border-ink-100 bg-white text-ink-600 shadow-card transition hover:border-danger-500 hover:text-danger-500">
                          <X size={15} />
                        </button>
                        <Link href={`/product/${p.slug}`} className="relative block aspect-[4/3] overflow-hidden rounded-sm bg-ink-50">
                          <Image src={p.images[0]} alt={p.name} fill sizes="280px" className="object-cover" />
                        </Link>
                        <Link href={`/product/${p.slug}`} className="mt-3 line-clamp-2 text-sm font-medium text-ink-900 hover:text-secondary-500">
                          {p.name}
                        </Link>
                        <div className="mt-3 flex gap-2">
                          <button className="btn-primary flex-1" disabled={p.stock <= 0} onClick={() => addToCart(p)}>
                            Add to Cart <ShoppingCart size={14} />
                          </button>
                          <button aria-label="Add to wishlist" onClick={() => toggleWishlist(p)}
                            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm border border-ink-100 bg-white text-ink-700 transition hover:border-primary-500 hover:text-primary-500">
                            <Heart size={16} />
                          </button>
                        </div>
                        <button onClick={() => toggleCompare(p)}
                          className="mt-2 flex h-9 w-full items-center justify-center gap-1.5 rounded-sm border border-ink-100 bg-white text-sm font-medium text-ink-700 transition hover:border-danger-500 hover:text-danger-500">
                          <X size={14} /> Remove
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => (
                  <tr key={row.label} className={cn(i % 2 === 1 && "bg-ink-50/60")}>
                    <td className="font-medium text-ink-600">{row.label}</td>
                    {products.map((p) => <td key={p.id}>{row.render(p)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
