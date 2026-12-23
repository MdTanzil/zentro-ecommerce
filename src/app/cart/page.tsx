"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ShoppingCart, X } from "lucide-react";
import { Breadcrumb } from "@/components/footer";
import { EmptyState, QuantityStepper } from "@/components/ui";
import { useShop } from "@/components/store-context";
import { cn, formatBDT } from "@/lib/utils";
import type { DeliveryZone } from "@/lib/bd-address";

export default function CartPage() {
  const { cart, cartSubtotal, updateCartQty, removeFromCart, toast, content } = useShop();
  const [zone, setZone] = useState<DeliveryZone>("INSIDE_DHAKA");
  const [couponInput, setCouponInput] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("zentro-coupon");
      if (saved) setCoupon(JSON.parse(saved));
      const savedZone = localStorage.getItem("zentro-zone");
      if (savedZone === "OUTSIDE_DHAKA" || savedZone === "INSIDE_DHAKA") setZone(savedZone);
    } catch { /* ignore */ }
  }, []);

  const discount = coupon ? Math.min(coupon.discount, cartSubtotal) : 0;
  const charge = (v: string, fallback: number) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? n : fallback;
  };
  const freeOver = charge(content.freeShippingThreshold, 5000);
  const zoneCharge = zone === "INSIDE_DHAKA"
    ? charge(content.shippingInsideDhaka, 60)
    : charge(content.shippingOutsideDhaka, 120);
  const freeShipping = freeOver > 0 && cartSubtotal - discount >= freeOver;
  const shipping = cart.length === 0 || freeShipping ? 0 : zoneCharge;
  const pickZone = (z: DeliveryZone) => {
    setZone(z);
    try { localStorage.setItem("zentro-zone", z); } catch { /* ignore */ }
  };
  const total = cartSubtotal - discount + shipping;

  const applyCoupon = async (e: FormEvent) => {
    e.preventDefault();
    setApplying(true);
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput, subtotal: cartSubtotal }),
      });
      const data = await res.json();
      if (!res.ok) { toast(data.error || "Coupon could not be applied."); return; }
      const applied = { code: data.coupon.code, discount: data.discount };
      setCoupon(applied);
      localStorage.setItem("zentro-coupon", JSON.stringify(applied));
      toast(`Coupon ${data.coupon.code} applied!`);
    } finally {
      setApplying(false);
    }
  };

  return (
    <>
      <Breadcrumb items={[{ label: "Shopping Cart" }]} />
      <div className="container-x py-8 lg:py-10">
        <h1 className="text-2xl font-semibold">Shopping Cart</h1>
        {cart.length === 0 ? (
          <div className="mt-6">
            <EmptyState
              title="Your cart is empty"
              body="Browse our electronics collection and add something you love."
              action={<Link href="/shop" className="btn-primary"><ShoppingCart size={15} /> Start Shopping</Link>}
            />
          </div>
        ) : (
          <div className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_380px]">
            <div className="card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="table-base min-w-[640px]">
                  <thead>
                    <tr><th>Products</th><th>Price</th><th>Quantity</th><th>Sub-Total</th><th aria-label="Remove" /></tr>
                  </thead>
                  <tbody>
                    {cart.map((item) => (
                      <tr key={item.productId + (item.variant || "")}>
                        <td>
                          <div className="flex items-center gap-3">
                            <Link href={`/product/${item.slug}`} className="relative h-16 w-16 shrink-0 overflow-hidden rounded-sm bg-ink-50">
                              <Image src={item.image} alt={item.name} fill sizes="64px" className="object-cover" />
                            </Link>
                            <div className="min-w-0">
                              <Link href={`/product/${item.slug}`} className="line-clamp-2 font-medium hover:text-secondary-500">{item.name}</Link>
                              {item.variant && <p className="mt-0.5 text-xs text-ink-500">{item.variant}</p>}
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap">
                          {item.oldPrice && <span className="mr-1.5 text-ink-400 line-through">{formatBDT(item.oldPrice)}</span>}
                          <span className="font-medium">{formatBDT(item.price)}</span>
                        </td>
                        <td>
                          <QuantityStepper small value={item.quantity} max={item.stock}
                            onChange={(qty) => updateCartQty(item.productId, item.variant, qty)} />
                        </td>
                        <td className="whitespace-nowrap font-semibold">{formatBDT(item.price * item.quantity)}</td>
                        <td>
                          <button aria-label="Remove item" onClick={() => removeFromCart(item.productId, item.variant)}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-ink-100 text-ink-500 transition hover:border-danger-500 hover:text-danger-500">
                            <X size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-wrap justify-between gap-3 border-t border-ink-100 p-4">
                <Link href="/shop" className="btn-outline"><ArrowLeft size={15} /> Return to Shop</Link>
                <button className="btn-secondary" onClick={() => toast("Cart updated.")}>Update Cart</button>
              </div>
            </div>

            <div className="space-y-5 lg:sticky lg:top-40">
              <div className="card p-5">
                <h2 className="font-semibold uppercase tracking-wide">Cart Totals</h2>
                <div className="mt-4 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Delivery zone">
                  {([
                    { zone: "INSIDE_DHAKA", label: "Inside Dhaka" },
                    { zone: "OUTSIDE_DHAKA", label: "Outside Dhaka" },
                  ] as const).map((option) => (
                    <label key={option.zone}
                      className={cn("flex cursor-pointer items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-[13px] font-semibold transition",
                        zone === option.zone ? "border-primary-500 bg-primary-50 text-primary-600" : "border-ink-100 text-ink-700 hover:border-primary-300")}>
                      <input type="radio" name="cart-zone" checked={zone === option.zone}
                        onChange={() => pickZone(option.zone)} className="accent-primary-500" />
                      {option.label}
                    </label>
                  ))}
                </div>
                <dl className="mt-4 space-y-2.5 text-sm">
                  <div className="flex justify-between"><dt className="text-ink-600">Sub-total</dt><dd className="font-medium">{formatBDT(cartSubtotal)}</dd></div>
                  <div className="flex justify-between"><dt className="text-ink-600">Shipping ({zone === "INSIDE_DHAKA" ? "Inside Dhaka" : "Outside Dhaka"})</dt><dd className="font-medium">{shipping === 0 ? "Free" : formatBDT(shipping)}</dd></div>
                  <div className="flex justify-between"><dt className="text-ink-600">Discount</dt><dd className="font-medium text-success-500">-{formatBDT(discount)}</dd></div>
                  <div className="flex justify-between"><dt className="text-ink-600">Tax</dt><dd className="font-medium">{formatBDT(0)}</dd></div>
                  <div className="flex justify-between border-t border-ink-100 pt-3 text-base">
                    <dt className="font-semibold">Total</dt><dd className="font-bold">{formatBDT(total)}</dd>
                  </div>
                </dl>
                {shipping > 0 && freeOver > 0 && (
                  <p className="mt-3 rounded-sm bg-secondary-50 px-3 py-2 text-xs text-secondary-600">
                    Add {formatBDT(freeOver - (cartSubtotal - discount))} more for free delivery.
                  </p>
                )}
                {freeShipping && cart.length > 0 && (
                  <p className="mt-3 rounded-sm bg-success-50 px-3 py-2 text-xs text-green-700">
                    Free delivery applied (order over {formatBDT(freeOver)}).
                  </p>
                )}
                <Link href="/checkout" className="btn-primary mt-5 w-full">Proceed to Checkout <ArrowRight size={15} /></Link>
              </div>

              <div className="card p-5">
                <h2 className="font-semibold uppercase tracking-wide">Coupon Code</h2>
                {coupon ? (
                  <div className="mt-3 flex items-center justify-between rounded-sm bg-success-50 px-3 py-2.5 text-sm">
                    <span><strong>{coupon.code}</strong> applied (-{formatBDT(discount)})</span>
                    <button aria-label="Remove coupon" onClick={() => { setCoupon(null); localStorage.removeItem("zentro-coupon"); }}>
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={applyCoupon} className="mt-3 flex gap-2">
                    <input value={couponInput} onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Try ZENTRO10" className="input uppercase" aria-label="Coupon code" />
                    <button type="submit" disabled={applying || !couponInput.trim()} className="btn-secondary shrink-0">
                      {applying ? "Applying..." : "Apply Coupon"}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
