"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, CreditCard, Mail, MapPin, Phone, Smartphone } from "lucide-react";
import { categories, popularTags } from "@/lib/data";
import { cn } from "@/lib/utils";
import { Logo } from "./header";
import { useShop } from "./store-context";

export function Newsletter() {
  const { toast } = useShop();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      toast(res.ok ? data.message : data.error || "Something went wrong.");
      if (res.ok) setEmail("");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="bg-secondary-800 py-12 text-white">
      <div className="container-x flex flex-col items-center text-center">
        <h2 className="text-2xl font-semibold sm:text-3xl">Subscribe to our newsletter</h2>
        <p className="mt-2 max-w-xl text-sm text-white/70">
          Get weekly deals, new arrivals and exclusive coupon codes for electronics in Bangladesh. No spam, ever.
        </p>
        <form onSubmit={submit} className="mt-6 flex w-full max-w-lg overflow-hidden rounded-sm bg-white p-1">
          <input
            type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address" aria-label="Email address"
            className="w-full px-3 text-sm text-ink-900 outline-none placeholder:text-ink-400"
          />
          <button type="submit" disabled={busy} className="btn-primary shrink-0">
            Subscribe <ArrowRight size={15} />
          </button>
        </form>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-sm font-semibold text-white/50">
          <span>Google</span><span>amazon</span><span>PHILIPS</span><span>TOSHIBA</span><span>SAMSUNG</span>
        </div>
      </div>
    </section>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-white/10 py-4 lg:border-0 lg:py-0">
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between text-left text-sm font-bold uppercase tracking-wider lg:pointer-events-none"
      >
        {title}
        <ChevronDown size={15} className={cn("transition lg:hidden", open && "rotate-180")} />
      </button>
      <div className={cn("mt-4 space-y-2.5 text-sm text-ink-300", open ? "block" : "hidden lg:block")}>
        {children}
      </div>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="bg-ink-900 text-white">
      <div className="container-x grid gap-2 py-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr] lg:gap-8 lg:py-14">
        <div className="pb-4 lg:pb-0">
          <Logo />
          <p className="mt-4 text-sm text-ink-300">Everything you need, at the center.</p>
          <div className="mt-4 space-y-2 text-sm">
            <p className="text-ink-400">Customer Supports:</p>
            <a href="tel:+8809612345678" className="flex items-center gap-2 font-semibold hover:text-primary-400">
              <Phone size={15} /> +880 9612-345678
            </a>
            <p className="flex items-start gap-2 text-ink-300">
              <MapPin size={15} className="mt-0.5 shrink-0" /> House 12, Road 5, Dhanmondi, Dhaka 1205, Bangladesh
            </p>
            <a href="mailto:support@zentro.com.bd" className="flex items-center gap-2 text-ink-300 hover:text-primary-400">
              <Mail size={15} /> support@zentro.com.bd
            </a>
          </div>
        </div>

        <FooterColumn title="Top Category">
          {categories.slice(0, 6).map((c) => (
            <Link key={c.slug} href={`/shop?category=${c.slug}`} className="block transition hover:text-white">{c.name}</Link>
          ))}
          <Link href="/shop" className="flex items-center gap-1 font-medium text-primary-400 hover:text-primary-300">
            Browse All Product <ArrowRight size={14} />
          </Link>
        </FooterColumn>

        <FooterColumn title="Quick Links">
          <Link href="/shop" className="block hover:text-white">Shop Product</Link>
          <Link href="/cart" className="block hover:text-white">Shopping Cart</Link>
          <Link href="/wishlist" className="block hover:text-white">Wishlist</Link>
          <Link href="/compare" className="block hover:text-white">Compare</Link>
          <Link href="/track-order" className="block hover:text-white">Track Order</Link>
          <Link href="/support" className="block hover:text-white">Customer Help</Link>
          <Link href="/about" className="block hover:text-white">About Us</Link>
        </FooterColumn>

        <FooterColumn title="Download App">
          <a href="#" className="flex items-center gap-3 rounded-md bg-white/10 px-4 py-3 transition hover:bg-white/15">
            <Smartphone size={22} />
            <span><span className="block text-[11px] text-ink-300">Get it on</span><span className="font-semibold text-white">Google Play</span></span>
          </a>
          <a href="#" className="flex items-center gap-3 rounded-md bg-white/10 px-4 py-3 transition hover:bg-white/15">
            <Smartphone size={22} />
            <span><span className="block text-[11px] text-ink-300">Download on the</span><span className="font-semibold text-white">App Store</span></span>
          </a>
        </FooterColumn>

        <FooterColumn title="Popular Tag">
          <div className="flex flex-wrap gap-2">
            {popularTags.map((tag) => (
              <Link key={tag} href={`/shop?tag=${encodeURIComponent(tag)}`}
                className="rounded-sm border border-white/15 px-2.5 py-1 text-xs transition hover:border-primary-500 hover:text-white">
                {tag}
              </Link>
            ))}
          </div>
        </FooterColumn>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-4 text-sm text-ink-400 sm:flex-row">
          <p>Zentro eCommerce © {new Date().getFullYear()}. All rights reserved.</p>
          <div className="flex items-center gap-2">
            <CreditCard size={18} />
            {["VISA", "Mastercard", "bKash", "Nagad", "COD"].map((m) => (
              <span key={m} className="rounded-sm bg-white/10 px-2 py-0.5 text-[11px] font-semibold text-white/80">{m}</span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

export function Breadcrumb({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <div className="border-b border-ink-100 bg-ink-50">
      <div className="container-x flex items-center gap-2 overflow-x-auto whitespace-nowrap py-3 text-sm text-ink-600">
        <Link href="/" className="font-medium hover:text-primary-500">Home</Link>
        {items.map((item, i) => (
          <span key={i} className="flex items-center gap-2">
            <span className="text-ink-300">›</span>
            {item.href ? (
              <Link href={item.href} className="hover:text-primary-500">{item.label}</Link>
            ) : (
              <span className="font-medium text-secondary-500">{item.label}</span>
            )}
          </span>
        ))}
      </div>
    </div>
  );
}
