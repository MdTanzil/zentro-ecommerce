"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Check, ChevronLeft, ChevronRight, Facebook, GitCompareArrows, Heart,
  Instagram, ShieldCheck, ShoppingCart, Twitter, Zap,
} from "lucide-react";
import { Modal, Price, ProductBadgeTag, QuantityStepper, Stars, Tabs } from "./ui";
import { useShop } from "./store-context";
import { cn, discountPercent, formatDate } from "@/lib/utils";
import type { Product, Review } from "@/lib/types";

export function ProductDetail({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, toggleWishlist, toggleCompare, isWishlisted, isCompared, markViewed, user, toast } = useShop();
  const [image, setImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [color, setColor] = useState(product.colors[0]);
  const [size, setSize] = useState(product.sizes[0]);
  const [tab, setTab] = useState("Description");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => { markViewed(product.slug); }, [product.slug, markViewed]);

  useEffect(() => {
    fetch(`/api/reviews?productId=${product.id}`)
      .then((r) => r.json())
      .then((d) => setReviews(d.reviews ?? []))
      .catch(() => setReviews([]));
  }, [product.id]);

  const variant = [color, size].filter(Boolean).join(" / ") || undefined;
  const buyNow = () => { addToCart(product, qty, variant); router.push("/checkout"); };

  const submitReview = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Could not submit review."); return; }
      setReviews((r) => [data.review, ...r]);
      setComment("");
      toast("Thank you! Your review has been published.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-2">
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-md border border-ink-100 bg-ink-50">
            <Image src={product.images[image]} alt={product.name} fill sizes="640px" className="object-cover" priority />
            <div className="absolute left-3 top-3">
              <ProductBadgeTag badge={product.badge} discount={discountPercent(product.price, product.oldPrice)} />
            </div>
            {product.images.length > 1 && (
              <>
                <button aria-label="Previous image" onClick={() => setImage((image - 1 + product.images.length) % product.images.length)}
                  className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-card hover:text-primary-500">
                  <ChevronLeft size={17} />
                </button>
                <button aria-label="Next image" onClick={() => setImage((image + 1) % product.images.length)}
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-card hover:text-primary-500">
                  <ChevronRight size={17} />
                </button>
              </>
            )}
          </div>
          <div className="mt-3 flex gap-2">
            {product.images.map((src, i) => (
              <button key={src} onClick={() => setImage(i)}
                className={cn("relative h-[72px] w-[72px] overflow-hidden rounded-sm border-2", i === image ? "border-primary-500" : "border-ink-100")}>
                <Image src={src} alt="" fill sizes="72px" className="object-cover" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Stars value={product.rating} size={16} />
            <span className="font-semibold">{product.rating} Star Rating</span>
            <span className="text-sm text-ink-500">({product.reviewCount.toLocaleString()} User feedback)</span>
          </div>
          <h1 className="mt-2 text-2xl font-semibold leading-snug sm:text-[28px]">{product.name}</h1>
          <div className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <p className="text-ink-600">Sku: <span className="font-medium text-ink-900">{product.sku}</span></p>
            <p className="text-ink-600">Availability:{" "}
              <span className={product.stock > 0 ? "font-medium text-success-500" : "font-medium text-danger-500"}>
                {product.stock > 0 ? `In Stock (${product.stock})` : "Out of Stock"}
              </span>
            </p>
            <p className="text-ink-600">Brand: <span className="font-medium text-ink-900">{product.brand}</span></p>
            <p className="text-ink-600">Category:{" "}
              <Link href={`/shop?category=${product.category}`} className="font-medium capitalize text-ink-900 hover:text-secondary-500">
                {product.category.replaceAll("-", " ")}
              </Link>
            </p>
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Price price={product.price} oldPrice={product.oldPrice} className="text-2xl" />
            {discountPercent(product.price, product.oldPrice) > 0 && (
              <span className="badge bg-warning-500 text-ink-900">{discountPercent(product.price, product.oldPrice)}% OFF</span>
            )}
          </div>
          <hr className="my-5 border-ink-100" />

          {product.colors.length > 0 && (
            <div>
              <p className="label">Color</p>
              <div className="flex gap-2">
                {product.colors.map((c) => (
                  <button key={c} aria-label={`Color ${c}`} onClick={() => setColor(c)}
                    className={cn("h-9 w-9 rounded-full border-2", color === c ? "border-primary-500 ring-2 ring-primary-100" : "border-ink-100")}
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
                    className={cn("rounded-sm border px-3.5 py-2 text-sm font-medium transition",
                      size === s ? "border-primary-500 bg-primary-50 text-primary-600" : "border-ink-100 hover:border-primary-500")}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="self-start">
              <QuantityStepper value={qty} onChange={setQty} max={product.stock || 1} />
            </div>
            <div className="grid grid-cols-2 gap-3 sm:contents">
              <button className="btn-primary h-11 px-2 text-[13px] sm:h-auto sm:flex-none sm:px-8 sm:text-sm" disabled={product.stock <= 0}
                onClick={() => addToCart(product, qty, variant)}>
                <ShoppingCart size={16} className="shrink-0" /> Add to Cart
              </button>
              <button className="btn-outline h-11 px-2 text-[13px] sm:h-auto sm:flex-none sm:px-8 sm:text-sm" disabled={product.stock <= 0} onClick={buyNow}>
                <Zap size={16} className="shrink-0" /> Buy Now
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 text-sm sm:mt-5 sm:flex sm:flex-wrap sm:items-center">
            <button
              onClick={() => toggleWishlist(product)}
              aria-pressed={isWishlisted(product.id)}
              className={cn(
                "flex items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border px-2 py-2.5 text-[13px] font-medium transition sm:gap-2 sm:px-4 sm:text-sm",
                isWishlisted(product.id)
                  ? "border-primary-500 bg-primary-50 text-primary-600"
                  : "border-ink-100 text-ink-700 hover:border-primary-500 hover:text-primary-600"
              )}
            >
              <Heart size={16} className={isWishlisted(product.id) ? "fill-primary-500 text-primary-500" : ""} />
              {isWishlisted(product.id) ? "Added to Wishlist" : "Add to Wishlist"}
            </button>
            <button
              onClick={() => toggleCompare(product)}
              aria-pressed={isCompared(product.id)}
              className={cn(
                "flex items-center justify-center gap-1.5 whitespace-nowrap rounded-sm border px-2 py-2.5 text-[13px] font-medium transition sm:gap-2 sm:px-4 sm:text-sm",
                isCompared(product.id)
                  ? "border-secondary-500 bg-secondary-50 text-secondary-600"
                  : "border-ink-100 text-ink-700 hover:border-secondary-500 hover:text-secondary-600"
              )}
            >
              {isCompared(product.id) ? <Check size={16} /> : <GitCompareArrows size={16} />}
              {isCompared(product.id) ? "Added to Compare" : "Add to Compare"}
            </button>
            {isCompared(product.id) && (
              <Link href="/compare" className="col-span-2 font-medium text-secondary-500 hover:underline sm:col-span-1">
                View Compare →
              </Link>
            )}
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-4 text-sm text-ink-600">
            <span className="flex items-center gap-2">
              Share product:
              <a href="#" aria-label="Share on Facebook" className="hover:text-secondary-500"><Facebook size={16} /></a>
              <a href="#" aria-label="Share on Twitter" className="hover:text-secondary-500"><Twitter size={16} /></a>
              <a href="#" aria-label="Share on Instagram" className="hover:text-secondary-500"><Instagram size={16} /></a>
            </span>
            <span className="flex items-center gap-1.5 font-medium text-ink-900">
              <ShieldCheck size={16} className="text-success-500" /> 100% Guarantee Safe Checkout
            </span>
          </div>
          <div className="mt-3 flex gap-1.5">
            {["VISA", "Mastercard", "bKash", "Nagad", "COD"].map((m) => (
              <span key={m} className="rounded-sm border border-ink-100 px-2 py-0.5 text-[11px] font-semibold text-ink-600">{m}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-10 rounded-md border border-ink-100 p-5 sm:p-7">
        <Tabs
          tabs={["Description", "Additional Information", "Specification", "Review"]}
          active={tab} onChange={setTab}
        />
        <div className="pt-6">
          {tab === "Description" && (
            <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
              <div>
                <h3 className="font-semibold">Description</h3>
                <p className="mt-3 leading-relaxed text-ink-600">{product.description}</p>
                <p className="mt-3 leading-relaxed text-ink-600">{product.shortDescription}</p>
                <h4 className="mt-6 font-semibold">Features</h4>
                <ul className="mt-3 space-y-2 text-sm text-ink-700">
                  {product.features.map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check size={16} className="mt-0.5 shrink-0 text-success-500" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-ink-50">
                  <Image src={product.images[0]} alt={product.name} fill sizes="360px" className="object-cover" />
                </div>
                <h4 className="mt-5 font-semibold">Shipping Information</h4>
                <ul className="mt-3 space-y-2 text-sm text-ink-600">
                  <li><strong className="text-ink-900">Courier:</strong> 1-2 days inside Dhaka, free over ৳5,000</li>
                  <li><strong className="text-ink-900">Nationwide:</strong> 2-4 days, ৳120 delivery charge</li>
                  <li><strong className="text-ink-900">Cash on Delivery:</strong> Available all over Bangladesh</li>
                  <li><strong className="text-ink-900">Warranty:</strong> Official brand warranty with service centre support</li>
                </ul>
              </div>
            </div>
          )}
          {tab === "Additional Information" && (
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {[
                ["Brand", product.brand], ["SKU", product.sku],
                ["Category", product.category.replaceAll("-", " ")],
                ["Stock", product.stock > 0 ? `${product.stock} available` : "Out of stock"],
                ["Sold", `${product.sold.toLocaleString()} units`],
                ["Tags", product.tags.join(", ") || "—"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between rounded-sm bg-ink-50 px-4 py-3">
                  <dt className="font-medium capitalize text-ink-600">{k}</dt>
                  <dd className="font-medium capitalize">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {tab === "Specification" && (
            <dl className="overflow-hidden rounded-md border border-ink-100 text-sm">
              {Object.entries(product.specifications).map(([k, v], i) => (
                <div key={k} className={cn("grid grid-cols-[160px_1fr] gap-4 px-4 py-3", i % 2 === 0 && "bg-ink-50")}>
                  <dt className="font-medium text-ink-600">{k}</dt>
                  <dd className="font-medium">{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {tab === "Review" && (
            <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
              <div>
                <h3 className="font-semibold">Customer Reviews ({reviews.length})</h3>
                <div className="mt-4 space-y-5">
                  {reviews.length === 0 && <p className="text-sm text-ink-600">No reviews yet. Be the first to review this product.</p>}
                  {reviews.map((r) => (
                    <div key={r.id} className="flex gap-3">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary-50 font-bold text-secondary-600">
                        {r.author.charAt(0)}
                      </span>
                      <div>
                        <p className="flex flex-wrap items-center gap-2 text-sm">
                          <strong>{r.author}</strong>
                          <span className="text-ink-400">{formatDate(r.createdAt)}</span>
                        </p>
                        <Stars value={r.rating} size={13} />
                        <p className="mt-1 text-sm leading-relaxed text-ink-600">{r.comment}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
              <form onSubmit={submitReview} className="h-fit rounded-md bg-ink-50 p-5">
                <h4 className="font-semibold">Write a Review</h4>
                <p className="mt-1 text-sm text-ink-600">
                  {user ? `Posting as ${user.name}` : "You are posting as a guest. Sign in for a verified badge."}
                </p>
                <div className="mt-4 flex gap-1">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <button key={i} type="button" aria-label={`${i} stars`} onClick={() => setRating(i)}
                      className={cn("text-2xl leading-none", i <= rating ? "text-primary-500" : "text-ink-200")}>
                      ★
                    </button>
                  ))}
                </div>
                <textarea
                  value={comment} onChange={(e) => setComment(e.target.value)} required rows={4}
                  placeholder="Share your experience with this product..."
                  className="input mt-4 resize-none"
                />
                <button type="submit" disabled={submitting} className="btn-primary mt-4 w-full">
                  {submitting ? "Publishing..." : "Submit Review"}
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export function RatingModal({
  open, onClose, productName, onSubmit,
}: {
  open: boolean; onClose: () => void; productName: string;
  onSubmit: (rating: number, comment: string) => Promise<void>;
}) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <Modal open={open} onClose={onClose}>
      <h3 className="text-lg font-semibold">Give a Rating</h3>
      <p className="mt-1 line-clamp-2 text-sm text-ink-600">{productName}</p>
      <div className="mt-4 flex gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <button key={i} type="button" aria-label={`${i} stars`} onClick={() => setRating(i)}
            className={cn("text-3xl leading-none", i <= rating ? "text-primary-500" : "text-ink-200")}>
            ★
          </button>
        ))}
      </div>
      <textarea value={comment} onChange={(e) => setComment(e.target.value)} rows={4}
        placeholder="Write your feedback..." className="input mt-4 resize-none" />
      <div className="mt-5 flex gap-3">
        <button className="btn-outline-gray flex-1" onClick={onClose}>Cancel</button>
        <button className="btn-primary flex-1" disabled={busy || !comment.trim()}
          onClick={async () => { setBusy(true); await onSubmit(rating, comment); setBusy(false); }}>
          {busy ? "Submitting..." : "Submit Review"}
        </button>
      </div>
    </Modal>
  );
}
