"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { GitCompareArrows, Heart, ShoppingCart } from "lucide-react";
import { Modal, Price, ProductBadgeTag, QuantityStepper, Stars } from "./ui";
import { useShop } from "./store-context";
import { cn, discountPercent } from "@/lib/utils";

export function QuickView() {
  const { quickView: product, setQuickView, addToCart, toggleWishlist, toggleCompare, isWishlisted, markViewed } = useShop();
  const [image, setImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [color, setColor] = useState<string | undefined>();
  const [size, setSize] = useState<string | undefined>();

  useEffect(() => {
    setImage(0); setQty(1);
    setColor(product?.colors[0]); setSize(product?.sizes[0]);
    if (product) markViewed(product.slug);
  }, [product, markViewed]);

  if (!product) return null;
  const variant = [color, size].filter(Boolean).join(" / ") || undefined;

  return (
    <Modal open onClose={() => setQuickView(null)} wide>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-ink-100 bg-ink-50">
            <Image src={product.images[image]} alt={product.name} fill sizes="480px" className="object-cover" />
            <div className="absolute left-3 top-3">
              <ProductBadgeTag badge={product.badge} discount={discountPercent(product.price, product.oldPrice)} />
            </div>
          </div>
          <div className="mt-3 flex gap-2">
            {product.images.map((src, i) => (
              <button key={src} onClick={() => setImage(i)}
                className={cn("relative h-16 w-16 overflow-hidden rounded-sm border-2", i === image ? "border-primary-500" : "border-ink-100")}>
                <Image src={src} alt="" fill sizes="64px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>
        <div>
          <div className="flex items-center gap-2">
            <Stars value={product.rating} />
            <span className="text-sm font-semibold">{product.rating}</span>
            <span className="text-sm text-ink-500">({product.reviewCount.toLocaleString()} reviews)</span>
          </div>
          <h3 className="mt-2 text-xl font-semibold leading-snug">{product.name}</h3>
          <p className="mt-2 text-sm text-ink-600">
            SKU: <span className="font-medium text-ink-900">{product.sku}</span>
            {" · "}Brand: <span className="font-medium text-ink-900">{product.brand}</span>
            {" · "}
            <span className={product.stock > 0 ? "font-medium text-success-500" : "font-medium text-danger-500"}>
              {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
            </span>
          </p>
          <Price price={product.price} oldPrice={product.oldPrice} className="mt-3 text-xl" />
          {product.colors.length > 0 && (
            <div className="mt-4">
              <p className="label">Color</p>
              <div className="flex gap-2">
                {product.colors.map((c) => (
                  <button key={c} aria-label={`Color ${c}`} onClick={() => setColor(c)}
                    className={cn("h-8 w-8 rounded-full border-2", color === c ? "border-primary-500 ring-2 ring-primary-100" : "border-ink-100")}
                    style={{ backgroundColor: c }} />
                ))}
              </div>
            </div>
          )}
          {product.sizes.length > 0 && (
            <div className="mt-4">
              <p className="label">Size</p>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((s) => (
                  <button key={s} onClick={() => setSize(s)}
                    className={cn("rounded-sm border px-3 py-1.5 text-sm font-medium transition",
                      size === s ? "border-primary-500 bg-primary-50 text-primary-600" : "border-ink-100 hover:border-primary-500")}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <QuantityStepper value={qty} onChange={setQty} max={product.stock || 1} />
            <button className="btn-primary flex-1" disabled={product.stock <= 0}
              onClick={() => { addToCart(product, qty, variant); setQuickView(null); }}>
              <ShoppingCart size={16} /> Add to Cart
            </button>
          </div>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <button onClick={() => toggleWishlist(product)} className="flex items-center gap-1.5 text-ink-700 hover:text-primary-500">
              <Heart size={15} className={isWishlisted(product.id) ? "fill-primary-500 text-primary-500" : ""} /> Add to Wishlist
            </button>
            <button onClick={() => toggleCompare(product)} className="flex items-center gap-1.5 text-ink-700 hover:text-primary-500">
              <GitCompareArrows size={15} /> Add to Compare
            </button>
            <Link href={`/product/${product.slug}`} onClick={() => setQuickView(null)} className="font-medium text-secondary-500 hover:underline">
              View full details
            </Link>
          </div>
        </div>
      </div>
    </Modal>
  );
}
