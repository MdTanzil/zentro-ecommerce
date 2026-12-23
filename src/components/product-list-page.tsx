"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/lib/types";

/** Loads catalog products by id from the API (for wishlist/compare/recent). */
export function useProductsByIds(ids: string[]): { products: Product[]; loading: boolean } {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const key = ids.join(",");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/products?perPage=48&sort=popular");
        const data = await res.json();
        const all: Product[] = data.products ?? [];
        if (!cancelled) {
          setProducts(key ? key.split(",").map((id) => all.find((p) => p.id === id)).filter(Boolean) as Product[] : []);
        }
      } catch {
        if (!cancelled) setProducts([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [key]);

  return { products, loading };
}

export function useProductsBySlugs(slugs: string[]): { products: Product[]; loading: boolean } {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const key = slugs.join(",");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/products?perPage=48&sort=popular");
        const data = await res.json();
        const all: Product[] = data.products ?? [];
        if (!cancelled) {
          setProducts(key ? key.split(",").map((slug) => all.find((p) => p.slug === slug)).filter(Boolean) as Product[] : []);
        }
      } catch {
        if (!cancelled) setProducts([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [key]);

  return { products, loading };
}
