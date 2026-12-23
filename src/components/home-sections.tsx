"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, GitCompareArrows, Heart, ShoppingCart } from "lucide-react";
import { ProductCard } from "./product-card";
import { Price, ProductBadgeTag, Stars } from "./ui";
import { useShop } from "./store-context";
import { cn, discountPercent, formatBDT } from "@/lib/utils";
import type { Product } from "@/lib/types";

export function DealCountdown() {
  const [left, setLeft] = useState({ d: 0, h: 0, m: 0, s: 0 });
  useEffect(() => {
    const target = Date.now() + (16 * 24 * 3600 + 21 * 3600 + 57 * 60) * 1000;
    const tick = () => {
      const diff = Math.max(0, target - Date.now());
      setLeft({
        d: Math.floor(diff / 86400000),
        h: Math.floor(diff / 3600000) % 24,
        m: Math.floor(diff / 60000) % 60,
        s: Math.floor(diff / 1000) % 60,
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  const cell = (v: number, label: string) => (
    <span className="flex flex-col items-center">
      <span className="min-w-9 rounded-sm bg-white/20 px-1.5 py-1 text-center font-bold">{String(v).padStart(2, "0")}</span>
      <span className="mt-0.5 text-[10px] uppercase">{label}</span>
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1.5 rounded-sm bg-primary-500 px-3 py-2 text-sm text-white">
      <span className="mr-1 hidden font-medium sm:inline">Deals ends in</span>
      {cell(left.d, "days")} : {cell(left.h, "hrs")} : {cell(left.m, "min")} : {cell(left.s, "sec")}
    </span>
  );
}

export function LargeDealCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, toggleCompare } = useShop();
  return (
    <div className="relative flex flex-col rounded-md border border-ink-100 bg-white p-4 sm:p-5">
      <div className="absolute left-4 top-4 z-10 flex gap-1.5">
        <ProductBadgeTag badge={product.badge} discount={discountPercent(product.price, product.oldPrice)} />
      </div>
      <Link href={`/product/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden rounded-sm bg-ink-50">
        <Image src={product.images[0]} alt={product.name} fill sizes="480px" className="object-cover" />
      </Link>
      <div className="mt-4 flex items-center gap-2">
        <Stars value={product.rating} />
        <span className="text-sm text-ink-500">({product.reviewCount.toLocaleString()})</span>
      </div>
      <Link href={`/product/${product.slug}`} className="mt-1.5 line-clamp-2 font-medium leading-snug hover:text-secondary-500">
        {product.name}
      </Link>
      <Price price={product.price} oldPrice={product.oldPrice} className="mt-2 text-lg" />
      <p className="mt-2 line-clamp-2 text-sm text-ink-600">{product.shortDescription}</p>
      <div className="mt-4 flex items-center gap-2">
        <button onClick={() => toggleWishlist(product)} aria-label="Add to wishlist"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-primary-50 text-primary-600 transition hover:bg-primary-100">
          <Heart size={18} />
        </button>
        <button onClick={() => addToCart(product)} className="btn-primary flex-1">
          <ShoppingCart size={16} /> Add to Cart
        </button>
        <button onClick={() => toggleCompare(product)} aria-label="Add to compare"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-primary-50 text-primary-600 transition hover:bg-primary-100">
          <GitCompareArrows size={18} />
        </button>
      </div>
    </div>
  );
}

export function TabbedProducts({
  title, tabs, products, layout = "side",
}: {
  title: string;
  tabs: { label: string; category: string }[];
  products: Product[];
  layout?: "side" | "top";
}) {
  const [active, setActive] = useState(tabs[0]?.category ?? "all");
  const items = useMemo(() => {
    const filtered = active === "all" ? products : products.filter((p) => p.category === active);
    return filtered.slice(0, 8);
  }, [active, products]);

  const tabButtons = (
    <>
      {tabs.map((tab) => (
        <button
          key={tab.category}
          onClick={() => setActive(tab.category)}
          className={cn(
            "whitespace-nowrap rounded-sm px-3 py-2 text-left text-sm font-medium transition",
            active === tab.category ? "bg-primary-500 text-white" : "text-ink-600 hover:bg-ink-50 hover:text-ink-900"
          )}
        >
          {tab.label}
        </button>
      ))}
    </>
  );

  if (layout === "top") {
    return (
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="section-title">{title}</h2>
          <div className="no-scrollbar flex items-center gap-1 overflow-x-auto">
            {tabButtons}
            <Link href="/shop" className="ml-2 flex items-center gap-1 whitespace-nowrap text-sm font-medium text-secondary-500 hover:underline">
              Browse All Products <ArrowRight size={14} />
            </Link>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
        {items.length === 0 && <p className="mt-5 text-sm text-ink-600">No products in this category yet.</p>}
      </div>
    );
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[220px_1fr]">
      <div>
        <h2 className="section-title">{title}</h2>
        <div className="no-scrollbar mt-4 flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible">
          {tabButtons}
        </div>
        <Link href="/shop" className="mt-4 hidden items-center gap-1 text-sm font-medium text-secondary-500 hover:underline lg:flex">
          Browse All Products <ArrowRight size={14} />
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        {items.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </div>
  );
}

export function HeroPriceBadge({ amount }: { amount: number }) {
  return (
    <span className="flex h-20 w-20 rotate-[-8deg] flex-col items-center justify-center rounded-full bg-secondary-500 text-center text-white shadow-card">
      <span className="text-[10px] font-semibold uppercase">Only</span>
      <span className="text-sm font-extrabold leading-tight">{formatBDT(amount)}</span>
    </span>
  );
}
