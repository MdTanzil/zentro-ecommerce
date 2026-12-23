"use client";

import {
  createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState,
} from "react";
import { CheckCircle2, X } from "lucide-react";
import { categories as seedCategories } from "@/lib/data";
import { defaultSiteContent, type SiteContent } from "@/lib/site-content";
import type { CartItem, Category, Product, PublicUser } from "@/lib/types";

interface Toast { id: number; message: string }

interface ShopState {
  cart: CartItem[];
  wishlist: string[];
  compare: string[];
  recent: string[];
  user: PublicUser | null;
  categories: Category[];
  refreshCategories: () => Promise<void>;
  content: SiteContent;
  refreshContent: () => Promise<void>;
  authLoading: boolean;
  quickView: Product | null;
  addToCart: (product: Product, quantity?: number, variant?: string) => void;
  updateCartQty: (productId: string, variant: string | undefined, qty: number) => void;
  removeFromCart: (productId: string, variant?: string) => void;
  clearCart: () => void;
  toggleWishlist: (product: Product) => void;
  toggleCompare: (product: Product) => void;
  isWishlisted: (id: string) => boolean;
  isCompared: (id: string) => boolean;
  markViewed: (slug: string) => void;
  setQuickView: (p: Product | null) => void;
  setUser: (u: PublicUser | null) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  toast: (message: string) => void;
  cartCount: number;
  cartSubtotal: number;
}

const ShopContext = createContext<ShopState | null>(null);

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function ShopProvider({
  children,
  initialContent,
}: {
  children: ReactNode;
  /** Frontend texts server-rendered by the root layout (latest admin save). */
  initialContent?: SiteContent;
}) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [categories, setCategories] = useState<Category[]>(seedCategories);
  const [content, setContent] = useState<SiteContent>(initialContent ?? defaultSiteContent);
  const [authLoading, setAuthLoading] = useState(true);
  const [quickView, setQuickView] = useState<Product | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const hydrated = useRef(false);

  useEffect(() => {
    setCart(load("zentro-cart", []));
    setWishlist(load("zentro-wishlist", []));
    setCompare(load("zentro-compare", []));
    setRecent(load("zentro-recent", []));
    hydrated.current = true;
    refreshUser();
    refreshCategories();
    refreshContent();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { if (hydrated.current) localStorage.setItem("zentro-cart", JSON.stringify(cart)); }, [cart]);
  useEffect(() => { if (hydrated.current) localStorage.setItem("zentro-wishlist", JSON.stringify(wishlist)); }, [wishlist]);
  useEffect(() => { if (hydrated.current) localStorage.setItem("zentro-compare", JSON.stringify(compare)); }, [compare]);
  useEffect(() => { if (hydrated.current) localStorage.setItem("zentro-recent", JSON.stringify(recent)); }, [recent]);

  const toast = useCallback((message: string) => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
      });
    } catch {
      // Even if the request fails, drop local state and leave protected pages;
      // the hard navigation below re-checks the session from the server.
    }
    setUser(null);
    // Hard navigation, not router.push: clearing the user first makes the
    // dashboard/admin shells fire their own redirect to
    // /sign-in?next=<current page>, which raced the soft navigation and
    // could leave the user sitting on the dashboard. A full page load
    // guarantees signed-out UI everywhere with no stale client state.
    window.location.assign("/sign-in");
  }, []);

  const refreshCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/categories", { cache: "no-store" });
      const data = await res.json();
      if (Array.isArray(data.categories) && data.categories.length) setCategories(data.categories);
    } catch { /* seed categories remain as fallback */ }
  }, []);

  const refreshContent = useCallback(async () => {
    try {
      const res = await fetch("/api/site-content", { cache: "no-store" });
      const data = await res.json();
      if (data.content) setContent({ ...defaultSiteContent, ...data.content });
    } catch { /* default texts remain as fallback */ }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me");
      const data = await res.json();
      setUser(data.user ?? null);
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const addToCart = useCallback((product: Product, quantity = 1, variant?: string) => {
    if (product.stock <= 0) { toast("This product is sold out."); return; }
    setCart((prev) => {
      const existing = prev.find((i) => i.productId === product.id && i.variant === variant);
      if (existing) {
        return prev.map((i) =>
          i === existing ? { ...i, quantity: Math.min(product.stock, i.quantity + quantity) } : i
        );
      }
      return [...prev, {
        productId: product.id, slug: product.slug, name: product.name,
        image: product.images[0], price: product.price, oldPrice: product.oldPrice,
        quantity: Math.min(product.stock, quantity), variant, stock: product.stock,
      }];
    });
    toast("Added to cart");
  }, [toast]);

  const updateCartQty = useCallback((productId: string, variant: string | undefined, qty: number) => {
    setCart((prev) => prev.map((i) =>
      i.productId === productId && i.variant === variant
        ? { ...i, quantity: Math.max(1, Math.min(i.stock, qty)) }
        : i
    ));
  }, []);

  const removeFromCart = useCallback((productId: string, variant?: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.variant === variant)));
  }, []);

  const toggleWishlist = useCallback((product: Product) => {
    setWishlist((prev) => {
      const exists = prev.includes(product.id);
      toast(exists ? "Removed from wishlist" : "Added to wishlist");
      return exists ? prev.filter((id) => id !== product.id) : [...prev, product.id];
    });
  }, [toast]);

  const toggleCompare = useCallback((product: Product) => {
    setCompare((prev) => {
      if (prev.includes(product.id)) { toast("Removed from compare"); return prev.filter((id) => id !== product.id); }
      if (prev.length >= 3) { toast("You can compare up to 3 products."); return prev; }
      toast("Added to compare");
      return [...prev, product.id];
    });
  }, [toast]);

  const markViewed = useCallback((slug: string) => {
    setRecent((prev) => [slug, ...prev.filter((s) => s !== slug)].slice(0, 12));
  }, []);

  const value = useMemo<ShopState>(() => ({
    cart, wishlist, compare, recent, user, categories, refreshCategories, content, refreshContent, authLoading, quickView,
    addToCart, updateCartQty, removeFromCart,
    clearCart: () => setCart([]),
    toggleWishlist, toggleCompare,
    isWishlisted: (id) => wishlist.includes(id),
    isCompared: (id) => compare.includes(id),
    markViewed, setQuickView, setUser, logout, refreshUser, toast,
    cartCount: cart.reduce((s, i) => s + i.quantity, 0),
    cartSubtotal: cart.reduce((s, i) => s + i.price * i.quantity, 0),
  }), [cart, wishlist, compare, recent, user, categories, refreshCategories, content, refreshContent, authLoading, quickView, addToCart, updateCartQty, removeFromCart, toggleWishlist, toggleCompare, markViewed, logout, refreshUser, toast]);

  return (
    <ShopContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-4 left-1/2 z-[100] flex w-full max-w-sm -translate-x-1/2 flex-col items-center gap-2 px-4 sm:left-auto sm:right-4 sm:translate-x-0 sm:items-end">
        {toasts.map((t) => (
          <div key={t.id} className="toast-in pointer-events-auto flex items-center gap-2 rounded-md bg-ink-900 px-4 py-3 text-sm font-medium text-white shadow-dropdown">
            <CheckCircle2 size={16} className="text-success-500" />
            {t.message}
            <button aria-label="Dismiss" onClick={() => setToasts((x) => x.filter((y) => y.id !== t.id))}>
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ShopContext.Provider>
  );
}

export function useShop(): ShopState {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used inside ShopProvider");
  return ctx;
}
