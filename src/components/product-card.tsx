"use client";

import Image from "next/image";
import Link from "next/link";
import { Eye, GitCompareArrows, Heart, ShoppingCart } from "lucide-react";
import { Price, ProductBadgeTag, Stars } from "./ui";
import { useShop } from "./store-context";
import { cn, discountPercent } from "@/lib/utils";
import type { Product } from "@/lib/types";

export function ProductCard({ product }: { product: Product }) {
  const { addToCart, toggleWishlist, isWishlisted, toggleCompare, isCompared, setQuickView } = useShop();
  const discount = discountPercent(product.price, product.oldPrice);
  const soldOut = product.stock <= 0;
  return (
    <div className="group relative flex flex-col rounded-md border border-ink-100 bg-white p-3 transition hover:shadow-card sm:p-4">
      <div className="absolute left-3 top-3 z-10 flex flex-col gap-1">
        <ProductBadgeTag badge={soldOut ? "SOLD OUT" : product.badge} discount={soldOut ? 0 : discount} />
      </div>
      <Link href={`/product/${product.slug}`} className="relative block aspect-[4/3] overflow-hidden rounded-sm bg-ink-50">
        <Image
          src={product.images[0]} alt={product.name} fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
          className={cn("object-cover transition duration-300 group-hover:scale-105", soldOut && "opacity-60 grayscale")}
        />
      </Link>
      <div className="absolute right-3 top-1/3 z-10 flex flex-col gap-2 opacity-100 transition focus-within:opacity-100 lg:opacity-0 lg:group-hover:opacity-100">
        <button
          aria-label="Add to wishlist" onClick={() => toggleWishlist(product)}
          className={cn("flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-card transition hover:text-primary-500",
            isWishlisted(product.id) && "text-primary-500")}
        >
          <Heart size={16} className={isWishlisted(product.id) ? "fill-primary-500" : ""} />
        </button>
        <button
          aria-label="Add to cart" onClick={() => addToCart(product)} disabled={soldOut}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-primary-500 text-white shadow-card transition hover:bg-primary-600 disabled:opacity-40"
        >
          <ShoppingCart size={16} />
        </button>
        <button
          aria-label="Quick view" onClick={() => setQuickView(product)}
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-card transition hover:text-primary-500"
        >
          <Eye size={16} />
        </button>
        <button
          aria-label={isCompared(product.id) ? "Remove from compare" : "Add to compare"}
          title={isCompared(product.id) ? "Remove from compare" : "Add to compare"}
          onClick={() => toggleCompare(product)}
          className={cn("flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-card transition hover:text-primary-500",
            isCompared(product.id) && "text-primary-500 ring-1 ring-primary-500")}
        >
          <GitCompareArrows size={16} />
        </button>
      </div>
      <div className="mt-3 flex items-center gap-1.5">
        <Stars value={product.rating} />
        <span className="text-xs text-ink-500">({product.reviewCount.toLocaleString()})</span>
      </div>
      <Link href={`/product/${product.slug}`} className="mt-1.5 line-clamp-2 min-h-[2.5rem] text-sm leading-snug text-ink-900 transition hover:text-secondary-500">
        {product.name}
      </Link>
      <Price price={product.price} oldPrice={product.oldPrice} className="mt-1.5" />
    </div>
  );
}

export function CompactProduct({ product }: { product: Product }) {
  return (
    <Link href={`/product/${product.slug}`} className="group flex items-center gap-3 rounded-md border border-ink-100 bg-white p-3 transition hover:shadow-card">
      <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-sm bg-ink-50">
        <Image src={product.images[0]} alt={product.name} fill sizes="64px" className="object-cover" />
      </span>
      <span className="min-w-0">
        <span className="line-clamp-2 text-sm leading-snug group-hover:text-secondary-500">{product.name}</span>
        <Price price={product.price} oldPrice={product.oldPrice} className="mt-1 text-sm" />
      </span>
    </Link>
  );
}
