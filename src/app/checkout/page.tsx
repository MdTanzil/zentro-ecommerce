"use client";

import { FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Banknote, CreditCard, Smartphone } from "lucide-react";
import { Breadcrumb } from "@/components/footer";
import { EmptyState } from "@/components/ui";
import { useShop } from "@/components/store-context";
import { cn, formatBDT } from "@/lib/utils";

const PAYMENT_OPTIONS = [
  { id: "COD", label: "Cash on Delivery", icon: Banknote, hint: "Pay in cash when your order arrives." },
  { id: "BKASH", label: "bKash", icon: Smartphone, hint: "Send money to 01700-000000 (Personal), then enter the transaction ID." },
  { id: "NAGAD", label: "Nagad", icon: Smartphone, hint: "Send money to 01700-000000 (Personal), then enter the transaction ID." },
  { id: "CARD", label: "Card Payment", icon: CreditCard, hint: "Demo card checkout — no real charge is made." },
] as const;

type PaymentId = (typeof PAYMENT_OPTIONS)[number]["id"];

export default function CheckoutPage() {
  const router = useRouter();
  const { cart, cartSubtotal, clearCart, user, toast } = useShop();
  const [payment, setPayment] = useState<PaymentId>("COD");
  const [shipDifferent, setShipDifferent] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null);
  const [form, setForm] = useState({
    firstName: "", lastName: "", company: "", address: "", country: "Bangladesh",
    region: "Dhaka", city: "", postalCode: "", email: "", phone: "",
    shipAddress: "", shipCity: "", shipArea: "", transactionId: "",
    cardName: "", cardNumber: "", cardExpiry: "", cardCvc: "",
  });

  useEffect(() => {
    try {
      const saved = localStorage.getItem("zentro-coupon");
      if (saved) setCoupon(JSON.parse(saved));
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f,
        firstName: f.firstName || user.name.split(" ")[0],
        lastName: f.lastName || user.name.split(" ").slice(1).join(" "),
        email: f.email || user.email,
        phone: f.phone || user.phone || "",
      }));
    }
  }, [user]);

  const discount = coupon ? Math.min(coupon.discount, cartSubtotal) : 0;
  const shipping = cartSubtotal - discount >= 5000 || cart.length === 0 ? 0 : 120;
  const total = cartSubtotal - discount + shipping;

  const set = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const placeOrder = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if ((payment === "BKASH" || payment === "NAGAD") && !form.transactionId.trim()) {
      setError("Please enter your bKash/Nagad transaction ID.");
      return;
    }
    if (payment === "CARD" && form.cardNumber.replace(/\s/g, "").length < 12) {
      setError("Please enter a valid card number (demo).");
      return;
    }
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: `${form.firstName} ${form.lastName}`.trim(),
          email: form.email, phone: form.phone,
          address: shipDifferent && form.shipAddress ? form.shipAddress : form.address,
          city: shipDifferent && form.shipCity ? form.shipCity : form.city,
          area: shipDifferent && form.shipArea ? form.shipArea : form.region,
          postalCode: form.postalCode,
          paymentMethod: payment,
          transactionId: form.transactionId || undefined,
          couponCode: coupon?.code ?? null,
          items: cart.map((i) => ({ productId: i.productId, quantity: i.quantity, variant: i.variant })),
        }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error || "Order could not be placed."); return; }
      clearCart();
      localStorage.removeItem("zentro-coupon");
      router.push(`/checkout/success?number=${data.order.number}&email=${encodeURIComponent(data.order.email)}`);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setPlacing(false);
    }
  };

  if (cart.length === 0) {
    return (
      <>
        <Breadcrumb items={[{ label: "Shopping Cart", href: "/cart" }, { label: "Checkout" }]} />
        <div className="container-x py-8">
          <EmptyState
            title="Your cart is empty"
            body="Add some products before checking out."
            action={<Link href="/shop" className="btn-primary">Start Shopping</Link>}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <Breadcrumb items={[{ label: "Shopping Cart", href: "/cart" }, { label: "Checkout" }]} />
      <form onSubmit={placeOrder} className="container-x grid items-start gap-8 py-8 lg:grid-cols-[1fr_400px] lg:py-10">
        <div>
          {!user && (
            <p className="mb-5 rounded-sm bg-secondary-50 px-4 py-3 text-sm text-secondary-600">
              Already have an account? <Link href="/sign-in" className="font-semibold underline">Sign in</Link> for faster checkout, or continue as guest.
            </p>
          )}
          <h1 className="text-xl font-semibold uppercase tracking-wide">Billing Information</h1>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="firstName">First Name</label>
              <input id="firstName" required value={form.firstName} onChange={set("firstName")} className="input" placeholder="First name" />
            </div>
            <div>
              <label className="label" htmlFor="lastName">Last Name</label>
              <input id="lastName" value={form.lastName} onChange={set("lastName")} className="input" placeholder="Last name" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="company">Company Name <span className="text-ink-400">(Optional)</span></label>
              <input id="company" value={form.company} onChange={set("company")} className="input" />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="address">Address</label>
              <input id="address" required value={form.address} onChange={set("address")} className="input" placeholder="House, road, area" />
            </div>
            <div>
              <label className="label" htmlFor="country">Country</label>
              <select id="country" value={form.country} onChange={set("country")} className="input">
                <option>Bangladesh</option>
              </select>
            </div>
            <div>
              <label className="label" htmlFor="region">Region / Area</label>
              <input id="region" required value={form.region} onChange={set("region")} className="input" placeholder="e.g. Dhanmondi" />
            </div>
            <div>
              <label className="label" htmlFor="city">City</label>
              <select id="city" required value={form.city} onChange={set("city")} className="input">
                <option value="">Select city</option>
                {["Dhaka", "Chattogram", "Khulna", "Rajshahi", "Sylhet", "Barishal", "Rangpur", "Mymensingh", "Cumilla", "Narayanganj"].map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="postalCode">Zip Code</label>
              <input id="postalCode" value={form.postalCode} onChange={set("postalCode")} className="input" placeholder="1205" />
            </div>
            <div>
              <label className="label" htmlFor="email">Email</label>
              <input id="email" type="email" required value={form.email} onChange={set("email")} className="input" placeholder="you@example.com" />
            </div>
            <div>
              <label className="label" htmlFor="phone">Phone Number</label>
              <input id="phone" required value={form.phone} onChange={set("phone")} className="input" placeholder="+8801XXXXXXXXX" />
            </div>
          </div>

          <label className="mt-5 flex cursor-pointer items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={shipDifferent} onChange={(e) => setShipDifferent(e.target.checked)} className="accent-primary-500" />
            Ship into different address
          </label>
          {shipDifferent && (
            <div className="mt-4 grid gap-4 rounded-md bg-ink-50 p-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="shipAddress">Shipping Address</label>
                <input id="shipAddress" value={form.shipAddress} onChange={set("shipAddress")} className="input" />
              </div>
              <div>
                <label className="label" htmlFor="shipCity">City</label>
                <input id="shipCity" value={form.shipCity} onChange={set("shipCity")} className="input" />
              </div>
              <div>
                <label className="label" htmlFor="shipArea">Area</label>
                <input id="shipArea" value={form.shipArea} onChange={set("shipArea")} className="input" />
              </div>
            </div>
          )}

          <h2 className="mt-8 text-xl font-semibold uppercase tracking-wide">Payment Option</h2>
          <div className="card mt-4 p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              {PAYMENT_OPTIONS.map((option) => (
                <label key={option.id}
                  className={cn("flex cursor-pointer items-start gap-3 rounded-md border p-4 transition",
                    payment === option.id ? "border-primary-500 bg-primary-50" : "border-ink-100 hover:border-primary-300")}>
                  <input type="radio" name="payment" checked={payment === option.id}
                    onChange={() => setPayment(option.id)} className="mt-1 accent-primary-500" />
                  <span>
                    <span className="flex items-center gap-2 font-semibold"><option.icon size={17} /> {option.label}</span>
                    <span className="mt-1 block text-[13px] text-ink-600">{option.hint}</span>
                  </span>
                </label>
              ))}
            </div>

            {(payment === "BKASH" || payment === "NAGAD") && (
              <div className="mt-4">
                <label className="label" htmlFor="transactionId">{payment === "BKASH" ? "bKash" : "Nagad"} Transaction ID</label>
                <input id="transactionId" value={form.transactionId} onChange={set("transactionId")}
                  className="input uppercase" placeholder="e.g. 9HX7K2LMNP" />
                <p className="mt-1.5 text-xs text-ink-500">We verify the transaction before confirming your order.</p>
              </div>
            )}

            {payment === "CARD" && (
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="cardName">Name on Card</label>
                  <input id="cardName" value={form.cardName} onChange={set("cardName")} className="input" />
                </div>
                <div className="sm:col-span-2">
                  <label className="label" htmlFor="cardNumber">Card Number</label>
                  <input id="cardNumber" inputMode="numeric" value={form.cardNumber} onChange={set("cardNumber")}
                    className="input" placeholder="4242 4242 4242 4242" />
                </div>
                <div>
                  <label className="label" htmlFor="cardExpiry">Expire Date</label>
                  <input id="cardExpiry" value={form.cardExpiry} onChange={set("cardExpiry")} className="input" placeholder="MM/YY" />
                </div>
                <div>
                  <label className="label" htmlFor="cardCvc">CVC</label>
                  <input id="cardCvc" inputMode="numeric" value={form.cardCvc} onChange={set("cardCvc")} className="input" placeholder="123" />
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="card p-5 lg:sticky lg:top-40">
          <h2 className="font-semibold uppercase tracking-wide">Order Summary</h2>
          <div className="mt-4 space-y-3">
            {cart.map((item) => (
              <div key={item.productId + (item.variant || "")} className="flex items-center gap-3">
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-sm bg-ink-50">
                  <Image src={item.image} alt="" fill sizes="56px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-sm font-medium">{item.name}</span>
                  <span className="text-sm text-ink-600">{item.quantity} × <span className="font-semibold text-secondary-500">{formatBDT(item.price)}</span></span>
                </span>
              </div>
            ))}
          </div>
          <dl className="mt-5 space-y-2.5 border-t border-ink-100 pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-ink-600">Sub-total</dt><dd className="font-medium">{formatBDT(cartSubtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-600">Shipping</dt><dd className="font-medium">{shipping === 0 ? "Free" : formatBDT(shipping)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-600">Discount{coupon ? ` (${coupon.code})` : ""}</dt><dd className="font-medium text-success-500">-{formatBDT(discount)}</dd></div>
            <div className="flex justify-between"><dt className="text-ink-600">Tax</dt><dd className="font-medium">{formatBDT(0)}</dd></div>
            <div className="flex justify-between border-t border-ink-100 pt-3 text-base">
              <dt className="font-semibold">Total</dt><dd className="font-bold">{formatBDT(total)}</dd>
            </div>
          </dl>
          {error && <p className="mt-4 rounded-sm bg-danger-50 px-3 py-2.5 text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={placing} className="btn-primary mt-5 w-full py-3.5">
            {placing ? "Placing Order..." : <>Place Order <ArrowRight size={15} /></>}
          </button>
          <p className="mt-3 text-center text-xs text-ink-500">
            By placing this order you agree to Zentro&apos;s terms and privacy policy.
          </p>
        </aside>
      </form>
    </>
  );
}
