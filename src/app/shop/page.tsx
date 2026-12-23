"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { brands, popularTags } from "@/lib/data";
import { useShop } from "@/components/store-context";
import { formatBDT } from "@/lib/utils";
import { Breadcrumb } from "@/components/footer";
import { ProductCard } from "@/components/product-card";
import { EmptyState, Pagination } from "@/components/ui";
import type { Product } from "@/lib/types";

const PRICE_PRESETS = [
  { label: "All Price", min: 0, max: 300000 },
  { label: "Under ৳10,000", min: 0, max: 10000 },
  { label: "৳10,000 – ৳30,000", min: 10000, max: 30000 },
  { label: "৳30,000 – ৳60,000", min: 30000, max: 60000 },
  { label: "৳60,000 – ৳1,00,000", min: 60000, max: 100000 },
  { label: "৳1,00,000+", min: 100000, max: 300000 },
];

function ShopInner() {
  const { categories } = useShop();
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") || "");
  const [category, setCategory] = useState(params.get("category") || "");
  const [tag, setTag] = useState(params.get("tag") || "");
  const [selectedBrands, setSelectedBrands] = useState<string[]>([]);
  const [preset, setPreset] = useState(0);
  const [maxPrice, setMaxPrice] = useState(300000);
  const [sort, setSort] = useState("popular");
  const [page, setPage] = useState(1);
  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    setSearch(params.get("search") || "");
    setCategory(params.get("category") || "");
    setTag(params.get("tag") || "");
    setPage(1);
    // Apply link filters (category/tag/search) for this visit only, then clean
    // the URL so a page refresh returns to All products with nothing preselected.
    if (params.toString()) window.history.replaceState(null, "", "/shop");
  }, [params]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    const q = new URLSearchParams({
      search, category, tag, sort, page: String(page), perPage: "12",
      min: String(PRICE_PRESETS[preset].min),
      max: String(Math.min(PRICE_PRESETS[preset].max, maxPrice)),
    });
    if (selectedBrands.length) q.set("brands", selectedBrands.join(","));
    try {
      const res = await fetch(`/api/products?${q}`);
      const data = await res.json();
      setProducts(data.products ?? []);
      setTotal(data.total ?? 0);
      setTotalPages(data.totalPages ?? 1);
    } finally {
      setLoading(false);
    }
  }, [search, category, tag, sort, page, preset, maxPrice, selectedBrands]);

  useEffect(() => {
    const t = setTimeout(fetchProducts, 200);
    return () => clearTimeout(t);
  }, [fetchProducts]);

  const activeChips = useMemo(() => {
    const chips: { label: string; clear: () => void }[] = [];
    if (category) chips.push({ label: categories.find((c) => c.slug === category)?.name || category, clear: () => setCategory("") });
    if (tag) chips.push({ label: tag, clear: () => setTag("") });
    if (search) chips.push({ label: `"${search}"`, clear: () => setSearch("") });
    selectedBrands.forEach((b) => chips.push({ label: b, clear: () => setSelectedBrands((x) => x.filter((y) => y !== b)) }));
    if (preset > 0) chips.push({ label: PRICE_PRESETS[preset].label, clear: () => setPreset(0) });
    return chips;
  }, [category, tag, search, selectedBrands, preset, categories]);

  const filters = (
    <div className="space-y-7">
      <div>
        <h4 className="text-sm font-bold uppercase tracking-wide">Category</h4>
        <div className="mt-3 space-y-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input type="radio" name="category" checked={!category} onChange={() => { setCategory(""); setPage(1); }} className="accent-primary-500" />
            All Categories
          </label>
          {categories.map((c) => (
            <label key={c.slug} className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="radio" name="category" checked={category === c.slug} onChange={() => { setCategory(c.slug); setPage(1); }} className="accent-primary-500" />
              {c.name}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-bold uppercase tracking-wide">Price Range</h4>
        <input
          type="range" min={5000} max={300000} step={5000} value={maxPrice}
          onChange={(e) => { setMaxPrice(Number(e.target.value)); setPage(1); }}
          className="mt-4 w-full accent-primary-500" aria-label="Maximum price"
        />
        <div className="mt-1 flex justify-between text-xs text-ink-600">
          <span>{formatBDT(0)}</span><span>up to {formatBDT(maxPrice)}</span>
        </div>
        <div className="mt-3 space-y-2">
          {PRICE_PRESETS.map((p, i) => (
            <label key={p.label} className="flex cursor-pointer items-center gap-2 text-sm">
              <input type="radio" name="price" checked={preset === i} onChange={() => { setPreset(i); setPage(1); }} className="accent-primary-500" />
              {p.label}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-bold uppercase tracking-wide">Popular Brands</h4>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {brands.slice(0, 12).map((b) => (
            <label key={b.slug} className="flex cursor-pointer items-center gap-2 text-sm">
              <input
                type="checkbox" checked={selectedBrands.includes(b.name)}
                onChange={(e) => {
                  setSelectedBrands((x) => e.target.checked ? [...x, b.name] : x.filter((y) => y !== b.name));
                  setPage(1);
                }}
                className="accent-primary-500"
              />
              {b.name}
            </label>
          ))}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-bold uppercase tracking-wide">Popular Tag</h4>
        <div className="mt-3 flex flex-wrap gap-2">
          {popularTags.map((t) => (
            <button key={t} onClick={() => { setTag(tag === t ? "" : t); setPage(1); }}
              className={`rounded-sm border px-2.5 py-1 text-xs font-medium transition ${tag === t ? "border-primary-500 bg-primary-50 text-primary-600" : "border-ink-100 hover:border-primary-500"}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="overflow-hidden rounded-md bg-primary-500 p-5 text-white">
        <div className="relative mb-3 aspect-[4/3] overflow-hidden rounded-sm">
          <Image src="https://images.unsplash.com/photo-1546868871-7041f2a55e12?q=80&w=800&auto=format&fit=crop" alt="Apple Watch" fill sizes="280px" className="object-cover" />
        </div>
        <h5 className="font-semibold">Apple Watch Series 9</h5>
        <p className="text-sm text-white/85">Heavy on Features. Light on Price.</p>
        <p className="mt-1 font-bold">{formatBDT(52999)}</p>
        <Link href="/product/apple-watch-series-9" className="btn mt-3 bg-white text-primary-600 hover:bg-primary-50">Add to Cart</Link>
      </div>
    </div>
  );

  return (
    <>
      <Breadcrumb items={[{ label: "Shop" }]} />
      <div className="container-x grid gap-8 py-8 lg:grid-cols-[280px_1fr] lg:py-10">
        <aside className="hidden lg:block">{filters}</aside>

        <div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input
                value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search for anything..." className="input pl-9" aria-label="Search products"
              />
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setDrawerOpen(true)} className="btn-outline-gray lg:hidden">
                <SlidersHorizontal size={15} /> Filters
              </button>
              <label className="flex items-center gap-2 text-sm text-ink-600">
                Sort by:
                <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }}
                  className="rounded-sm border border-ink-100 px-2.5 py-2.5 text-sm font-medium text-ink-900 outline-none focus:border-secondary-500">
                  <option value="popular">Most Popular</option>
                  <option value="newest">Newest</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </label>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <span className="text-sm font-medium text-ink-600">Active Filters:</span>
            {activeChips.length === 0 && <span className="text-sm text-ink-400">None</span>}
            {activeChips.map((chip) => (
              <button key={chip.label} onClick={chip.clear}
                className="flex items-center gap-1 rounded-full bg-ink-50 px-3 py-1 text-xs font-medium transition hover:bg-danger-50 hover:text-danger-500">
                {chip.label} <X size={12} />
              </button>
            ))}
            <span className="ml-auto text-sm text-ink-600">
              <strong className="text-ink-900">{total.toLocaleString()}</strong> Results found.
            </span>
          </div>

          {loading ? (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="animate-pulse rounded-md border border-ink-100 p-4">
                  <div className="aspect-[4/3] rounded-sm bg-ink-50" />
                  <div className="mt-3 h-3 w-2/3 rounded bg-ink-50" />
                  <div className="mt-2 h-3 w-full rounded bg-ink-50" />
                  <div className="mt-2 h-4 w-1/2 rounded bg-ink-50" />
                </div>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="mt-6">
              <EmptyState
                title="No products found"
                body="Try a different search or clear some filters to see more products."
                action={<button className="btn-primary" onClick={() => { setSearch(""); setCategory(""); setTag(""); setSelectedBrands([]); setPreset(0); setMaxPrice(300000); }}>Clear All Filters</button>}
              />
            </div>
          ) : (
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
              {products.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          )}

          <div className="mt-8">
            <Pagination page={page} totalPages={totalPages} onChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
          </div>
        </div>
      </div>

      {drawerOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="fade-in absolute inset-0 bg-ink-900/60" onClick={() => setDrawerOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-[300px] overflow-y-auto bg-white p-5 shadow-dropdown">
            <div className="mb-5 flex items-center justify-between">
              <h3 className="font-semibold">Filters</h3>
              <button aria-label="Close filters" onClick={() => setDrawerOpen(false)}><X size={20} /></button>
            </div>
            {filters}
            <button className="btn-primary mt-6 w-full" onClick={() => setDrawerOpen(false)}>
              Show {total.toLocaleString()} Products
            </button>
          </aside>
        </div>
      )}
    </>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="container-x py-16 text-center text-ink-600">Loading shop...</div>}>
      <ShopInner />
    </Suspense>
  );
}
