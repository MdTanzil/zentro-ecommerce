"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown, CircleHelp, Facebook, GitCompareArrows, Heart, Instagram,
  LayoutDashboard, LogOut, MapPin, Menu, Package, Phone, Search, ShieldCheck,
  ShoppingCart, Twitter, User, X, Youtube,
} from "lucide-react";
import { categories } from "@/lib/data";
import { cn, formatBDT } from "@/lib/utils";
import { useShop } from "./store-context";
import type { Product } from "@/lib/types";

export function Logo({ dark = false, small = false }: { dark?: boolean; small?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-2" aria-label="Zentro home">
      <span className={cn("flex items-center justify-center rounded-full bg-primary-500 font-extrabold text-white", small ? "h-8 w-8 text-lg" : "h-10 w-10 text-xl")}>
        Z
      </span>
      <span className={cn("font-extrabold uppercase tracking-wide", small ? "text-xl" : "text-2xl", dark ? "text-ink-900" : "text-white")}>
        Zentro
      </span>
    </Link>
  );
}

function SearchBox({ onDone }: { onDone?: () => void }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [open, setOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  useEffect(() => {
    if (query.trim().length < 2) { setResults([]); return; }
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/products?search=${encodeURIComponent(query)}&perPage=6`);
        const data = await res.json();
        setResults(data.products ?? []);
        setOpen(true);
      } catch { /* search suggestions are best-effort */ }
    }, 250);
    return () => clearTimeout(t);
  }, [query]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setOpen(false);
    onDone?.();
    router.push(`/shop?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div ref={boxRef} className="relative w-full">
      <form onSubmit={submit} className="flex overflow-hidden rounded-sm bg-white">
        <input
          value={query} onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length && setOpen(true)}
          placeholder="Search for anything..."
          className="w-full px-4 py-2.5 text-sm text-ink-900 outline-none placeholder:text-ink-400"
          aria-label="Search products"
        />
        <button type="submit" aria-label="Search" className="flex items-center px-4 text-ink-900 transition hover:text-primary-500">
          <Search size={20} />
        </button>
      </form>
      {open && results.length > 0 && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-md border border-ink-100 bg-white shadow-dropdown">
          {results.map((p) => (
            <Link key={p.id} href={`/product/${p.slug}`} onClick={() => { setOpen(false); onDone?.(); }}
              className="flex items-center gap-3 px-3 py-2.5 transition hover:bg-ink-50">
              <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-sm bg-ink-50">
                <Image src={p.images[0]} alt="" fill sizes="40px" className="object-cover" />
              </span>
              <span className="line-clamp-1 flex-1 text-sm text-ink-900">{p.name}</span>
              <span className="text-sm font-semibold text-secondary-500">{formatBDT(p.price)}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function IconBadge({ count }: { count: number }) {
  if (!count) return null;
  return (
    <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-bold text-secondary-600 shadow">
      {count}
    </span>
  );
}

export function Header() {
  const { cart, cartCount, cartSubtotal, wishlist, compare, user, setUser, toast } = useShop();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => { setMobileOpen(false); setCategoryOpen(false); }, [pathname]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    setUserOpen(false);
    toast("Signed out. See you soon!");
    router.push("/");
  };

  const navLinks = [
    { href: "/track-order", label: "Track Order", icon: MapPin },
    { href: "/compare", label: "Compare", icon: GitCompareArrows },
    { href: "/support", label: "Customer Support", icon: CircleHelp },
    { href: "/faqs", label: "Need Help", icon: CircleHelp },
  ];

  return (
    <header className="sticky top-0 z-[60] shadow-sm">
      {/* Topbar */}
      <div className="bg-secondary-800 text-white">
        <div className="container-x flex h-10 items-center justify-between text-[13px]">
          <p className="truncate">Welcome to Zentro online eCommerce store.</p>
          <div className="hidden items-center gap-4 md:flex">
            <span className="flex items-center gap-2 text-white/80">
              Follow us:
              <a href="#" aria-label="Twitter" className="hover:text-primary-400"><Twitter size={15} /></a>
              <a href="#" aria-label="Facebook" className="hover:text-primary-400"><Facebook size={15} /></a>
              <a href="#" aria-label="YouTube" className="hover:text-primary-400"><Youtube size={15} /></a>
              <a href="#" aria-label="Instagram" className="hover:text-primary-400"><Instagram size={15} /></a>
            </span>
            <span className="h-4 w-px bg-white/25" />
            <button className="flex items-center gap-1 hover:text-primary-400">Eng <ChevronDown size={13} /></button>
            <button className="flex items-center gap-1 hover:text-primary-400">BDT <ChevronDown size={13} /></button>
          </div>
        </div>
      </div>

      {/* Main header */}
      <div className="bg-secondary-600">
        <div className="container-x flex items-center gap-4 py-4 lg:gap-10">
          <button className="text-white lg:hidden" aria-label="Open menu" onClick={() => setMobileOpen(true)}>
            <Menu size={24} />
          </button>
          <Logo small={false} />
          <div className="hidden flex-1 md:block">
            <SearchBox />
          </div>
          <div className="ml-auto flex items-center gap-5 text-white sm:gap-6">
            <div className="relative" onMouseEnter={() => setCartOpen(true)} onMouseLeave={() => setCartOpen(false)}>
              <Link href="/cart" aria-label="Shopping cart" className="relative block transition hover:text-primary-200">
                <ShoppingCart size={24} />
                <IconBadge count={cartCount} />
              </Link>
              {cartOpen && (
                <div className="absolute right-0 top-full z-50 hidden w-80 pt-3 lg:block">
                  <div className="rounded-md border border-ink-100 bg-white p-4 text-ink-900 shadow-dropdown">
                    <h4 className="font-semibold">Shopping Cart ({String(cartCount).padStart(2, "0")})</h4>
                    {cart.length === 0 ? (
                      <p className="mt-3 text-sm text-ink-600">Your cart is empty.</p>
                    ) : (
                      <>
                        <div className="mt-3 space-y-3">
                          {cart.slice(0, 3).map((item) => (
                            <div key={item.productId + (item.variant || "")} className="flex items-center gap-3">
                              <span className="relative h-12 w-12 shrink-0 overflow-hidden rounded-sm bg-ink-50">
                                <Image src={item.image} alt="" fill sizes="48px" className="object-cover" />
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="line-clamp-1 text-sm">{item.name}</span>
                                <span className="text-sm text-ink-600">{item.quantity} × <span className="font-semibold text-secondary-500">{formatBDT(item.price)}</span></span>
                              </span>
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 flex justify-between border-t border-ink-100 pt-3 text-sm">
                          <span className="text-ink-600">Sub-Total:</span>
                          <span className="font-semibold">{formatBDT(cartSubtotal)}</span>
                        </div>
                        <Link href="/checkout" className="btn-primary mt-3 w-full">Checkout Now</Link>
                        <Link href="/cart" className="btn-outline mt-2 w-full">View Cart</Link>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
            <Link href="/wishlist" aria-label="Wishlist" className="relative transition hover:text-primary-200">
              <Heart size={24} />
              <IconBadge count={wishlist.length} />
            </Link>
            <div className="relative">
              <button aria-label="Account" onClick={() => setUserOpen(!userOpen)} className="relative block transition hover:text-primary-200">
                {user ? (
                  <span className="flex h-7 w-7 items-center justify-center rounded-full text-sm font-bold text-white" style={{ backgroundColor: user.avatarColor }}>
                    {user.name.charAt(0)}
                  </span>
                ) : (
                  <User size={24} />
                )}
              </button>
              {userOpen && (
                <div className="absolute right-0 top-full z-50 w-64 pt-3">
                  <div className="rounded-md border border-ink-100 bg-white p-4 text-ink-900 shadow-dropdown">
                    {user ? (
                      <>
                        <p className="font-semibold">{user.name}</p>
                        <p className="truncate text-sm text-ink-600">{user.email}</p>
                        <div className="mt-3 space-y-1 border-t border-ink-100 pt-3 text-sm">
                          <Link href="/dashboard" onClick={() => setUserOpen(false)} className="flex items-center gap-2 rounded px-2 py-1.5 hover:bg-ink-50"><LayoutDashboard size={15} /> Dashboard</Link>
                          <Link href="/dashboard/orders" onClick={() => setUserOpen(false)} className="flex items-center gap-2 rounded px-2 py-1.5 hover:bg-ink-50"><Package size={15} /> Order History</Link>
                          {user.role === "ADMIN" && (
                            <Link href="/admin" onClick={() => setUserOpen(false)} className="flex items-center gap-2 rounded px-2 py-1.5 font-medium text-primary-600 hover:bg-primary-50"><ShieldCheck size={15} /> Admin Panel</Link>
                          )}
                          <button onClick={logout} className="flex w-full items-center gap-2 rounded px-2 py-1.5 text-danger-500 hover:bg-danger-50"><LogOut size={15} /> Log Out</button>
                        </div>
                      </>
                    ) : (
                      <>
                        <h4 className="font-semibold">Sign in to your account</h4>
                        <Link href="/sign-in" onClick={() => setUserOpen(false)} className="btn-primary mt-3 w-full">Sign In</Link>
                        <p className="mt-3 text-center text-sm text-ink-600">
                          Don&apos;t have account?{" "}
                          <Link href="/sign-up" onClick={() => setUserOpen(false)} className="font-medium text-secondary-500 hover:underline">Sign Up</Link>
                        </p>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="container-x pb-4 md:hidden">
          <SearchBox />
        </div>
      </div>

      {/* Nav bar */}
      <nav className="hidden border-b border-ink-100 bg-white lg:block">
        <div className="container-x flex items-center gap-8">
          <div className="relative">
            <button
              onClick={() => setCategoryOpen(!categoryOpen)}
              className={cn("my-2 flex items-center gap-2 rounded-sm px-4 py-2.5 text-sm font-semibold transition",
                categoryOpen ? "bg-primary-500 text-white" : "bg-ink-50 hover:bg-primary-50 hover:text-primary-600")}
            >
              All Category <ChevronDown size={15} className={cn("transition", categoryOpen && "rotate-180")} />
            </button>
            {categoryOpen && (
              <div className="absolute left-0 top-full z-50 flex w-[720px] overflow-hidden rounded-md border border-ink-100 bg-white shadow-dropdown">
                <ul className="w-64 shrink-0 py-2">
                  {categories.map((c) => (
                    <li key={c.slug}>
                      <Link href={`/shop?category=${c.slug}`}
                        className="flex items-center justify-between px-4 py-2.5 text-sm transition hover:bg-ink-50 hover:text-primary-600">
                        {c.name} <ChevronDown size={14} className="-rotate-90 text-ink-400" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="flex-1 border-l border-ink-100 bg-ink-50/60 p-5">
                  <h5 className="text-sm font-semibold uppercase tracking-wide">Featured Categories</h5>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    {categories.slice(0, 4).map((c) => (
                      <Link key={c.slug} href={`/shop?category=${c.slug}`} className="group relative overflow-hidden rounded-md">
                        <span className="relative block h-24">
                          <Image src={c.image} alt={c.name} fill sizes="240px" className="object-cover transition group-hover:scale-105" />
                        </span>
                        <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink-900/80 to-transparent px-3 pb-2 pt-6 text-sm font-semibold text-white">
                          {c.name}
                        </span>
                      </Link>
                    ))}
                  </div>
                  <div className="mt-4 rounded-md bg-warning-50 p-4">
                    <p className="font-semibold text-ink-900">21% Discount on selected audio</p>
                    <p className="text-sm text-ink-600">Escape the noise. Starting price: {formatBDT(8999)}</p>
                    <Link href="/shop?category=headphones" className="btn-primary mt-3">Shop Now</Link>
                  </div>
                </div>
              </div>
            )}
          </div>
          {navLinks.map((link) => (
            <Link key={link.label} href={link.href}
              className={cn("flex items-center gap-1.5 py-3 text-sm font-medium transition hover:text-primary-500",
                pathname === link.href && "text-primary-500")}>
              <link.icon size={16} className="text-ink-500" /> {link.label}
              {link.label === "Compare" && compare.length > 0 && (
                <span className="badge bg-primary-500 text-white">{compare.length}</span>
              )}
            </Link>
          ))}
          <a href="tel:+8809612345678" className="ml-auto flex items-center gap-2 py-3 text-sm font-medium">
            <Phone size={16} /> +880 9612-345678
          </a>
        </div>
      </nav>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="fade-in absolute inset-0 bg-ink-900/60" onClick={() => setMobileOpen(false)} />
          <aside className="absolute left-0 top-0 flex h-full w-[300px] flex-col overflow-y-auto bg-white shadow-dropdown">
            <div className="flex items-center justify-between bg-secondary-600 px-4 py-4">
              <Logo small />
              <button aria-label="Close menu" onClick={() => setMobileOpen(false)} className="text-white"><X size={22} /></button>
            </div>
            <div className="p-4">
              <h5 className="text-xs font-bold uppercase tracking-wider text-ink-500">All Category</h5>
              <ul className="mt-2">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link href={`/shop?category=${c.slug}`} className="flex items-center justify-between border-b border-ink-50 py-2.5 text-sm font-medium">
                      {c.name} <ChevronDown size={14} className="-rotate-90 text-ink-400" />
                    </Link>
                  </li>
                ))}
              </ul>
              <h5 className="mt-5 text-xs font-bold uppercase tracking-wider text-ink-500">Quick Links</h5>
              <ul className="mt-2">
                {[...navLinks, { href: "/shop", label: "Shop", icon: ShoppingCart }, { href: "/blog", label: "Blog", icon: Package }, { href: "/about", label: "About Us", icon: User }].map((link) => (
                  <li key={link.label}>
                    <Link href={link.href} className="flex items-center gap-2 border-b border-ink-50 py-2.5 text-sm font-medium">
                      <link.icon size={16} className="text-ink-500" /> {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <a href="tel:+8809612345678" className="mt-5 flex items-center gap-2 text-sm font-semibold">
                <Phone size={16} className="text-primary-500" /> +880 9612-345678
              </a>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}
