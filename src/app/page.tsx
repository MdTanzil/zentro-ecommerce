import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight, Headset, PackageCheck, RotateCcw, ShieldCheck, Truck,
} from "lucide-react";
import { blogPosts, categories, store } from "@/lib/store";
import { formatBDT } from "@/lib/utils";
import { CompactProduct, ProductCard } from "@/components/product-card";
import { DealCountdown, HeroPriceBadge, LargeDealCard, TabbedProducts } from "@/components/home-sections";

export const dynamic = "force-dynamic";

const features = [
  { icon: Truck, title: "Fastest Delivery", body: "Delivery in 24/H inside Dhaka" },
  { icon: RotateCcw, title: "24 Hours Return", body: "100% money-back guarantee" },
  { icon: ShieldCheck, title: "Secure Payment", body: "Your money is safe" },
  { icon: Headset, title: "Support 24/7", body: "Live contact/message" },
];

export default function HomePage() {
  const products = store.products;
  const bySlug = (slug: string) => products.find((p) => p.slug === slug)!;
  const hero = bySlug("playstation-5-slim");
  const deal = bySlug("xbox-series-x");
  const bestDeals = products.filter((p) => p.oldPrice && p.id !== deal.id).slice(0, 8);
  const flashSale = [...products].filter((p) => p.oldPrice).slice(0, 3);
  const bestSellers = [...products].sort((a, b) => b.sold - a.sold).slice(0, 3);
  const topRated = [...products].sort((a, b) => b.rating - a.rating).slice(0, 3);
  const newArrival = [...products].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="container-x grid gap-4 py-4 lg:grid-cols-3 lg:py-6">
        <div className="relative overflow-hidden rounded-md bg-ink-50 lg:col-span-2">
          <div className="grid items-center gap-4 p-6 sm:grid-cols-2 sm:p-10">
            <div>
              <p className="text-sm font-bold uppercase tracking-wider text-secondary-500">— The best place to play</p>
              <h1 className="mt-2 text-4xl font-bold leading-tight sm:text-5xl">PlayStation 5 Consoles</h1>
              <p className="mt-3 text-ink-600">
                Next-gen gaming with official warranty, cash on delivery and fast shipping anywhere in Bangladesh.
              </p>
              <Link href={`/product/${hero.slug}`} className="btn-primary mt-5">
                Shop Now <ArrowRight size={15} />
              </Link>
              <div className="mt-6 flex gap-1.5">
                <span className="h-2 w-6 rounded-full bg-ink-900" />
                <span className="h-2 w-2 rounded-full bg-ink-300" />
                <span className="h-2 w-2 rounded-full bg-ink-300" />
              </div>
            </div>
            <div className="relative">
              <div className="relative aspect-[4/3] overflow-hidden rounded-md">
                <Image src={hero.images[0]} alt={hero.name} fill sizes="560px" className="object-cover" priority />
              </div>
              <div className="absolute -right-2 -top-2 sm:right-2">
                <HeroPriceBadge amount={hero.price} />
              </div>
            </div>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <div className="relative overflow-hidden rounded-md bg-ink-900 p-6 text-white">
            <p className="text-xs font-bold uppercase tracking-wider text-warning-500">Summer Sales</p>
            <h3 className="mt-1.5 text-xl font-semibold">New Google Pixel 8 Pro</h3>
            <p className="mt-1 text-sm text-white/70">{formatBDT(98999)} with official warranty</p>
            <Link href="/product/google-pixel-8-pro" className="btn-primary mt-4">Shop Now <ArrowRight size={14} /></Link>
          </div>
          <div className="relative overflow-hidden rounded-md bg-ink-50 p-6">
            <h3 className="text-xl font-semibold">Xiaomi Buds 4 Pro</h3>
            <p className="mt-1 text-sm font-semibold text-secondary-500">{formatBDT(8999)}</p>
            <Link href="/product/xiaomi-buds-4-pro" className="btn-secondary mt-4">Shop Now <ArrowRight size={14} /></Link>
          </div>
        </div>
      </section>

      {/* Features strip */}
      <section className="container-x">
        <div className="grid grid-cols-2 gap-4 rounded-md border border-ink-100 px-4 py-5 lg:grid-cols-4 lg:px-8">
          {features.map((f) => (
            <div key={f.title} className="flex items-center gap-3">
              <f.icon size={34} strokeWidth={1.4} className="shrink-0 text-ink-900" />
              <div>
                <p className="text-sm font-semibold uppercase">{f.title}</p>
                <p className="text-[13px] text-ink-600">{f.body}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Best Deals */}
      <section className="container-x py-10 lg:py-14">
        <div className="flex flex-wrap items-center gap-4">
          <h2 className="section-title">Best Deals</h2>
          <DealCountdown />
          <Link href="/shop" className="ml-auto flex items-center gap-1 text-sm font-medium text-secondary-500 hover:underline">
            Browse All Products <ArrowRight size={14} />
          </Link>
        </div>
        <div className="mt-5 grid gap-4 lg:grid-cols-2">
          <LargeDealCard product={deal} />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
            {bestDeals.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="bg-ink-50/60 py-10 lg:py-14">
        <div className="container-x">
          <h2 className="section-title text-center">Shop with Categories</h2>
          <div className="no-scrollbar mt-6 flex gap-4 overflow-x-auto pb-1 lg:grid lg:grid-cols-6 lg:overflow-visible">
            {categories.slice(0, 6).map((c) => (
              <Link key={c.slug} href={`/shop?category=${c.slug}`}
                className="group w-40 shrink-0 rounded-md border border-ink-100 bg-white p-4 text-center transition hover:border-primary-500 hover:shadow-card lg:w-auto">
                <span className="relative mx-auto block aspect-[4/3] overflow-hidden rounded-sm bg-ink-50">
                  <Image src={c.image} alt={c.name} fill sizes="200px" className="object-cover transition group-hover:scale-105" />
                </span>
                <span className="mt-3 block text-sm font-medium">{c.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container-x py-10 lg:py-14">
        <TabbedProducts
          title="Featured Products"
          tabs={[
            { label: "All Product", category: "all" },
            { label: "Smart Phone", category: "smartphone" },
            { label: "Laptop", category: "computer-laptop" },
            { label: "Headphone", category: "headphones" },
            { label: "TV", category: "tv-homes" },
          ]}
          products={products.filter((p) => p.featured).concat(products.filter((p) => !p.featured))}
        />
      </section>

      {/* Promo banners */}
      <section className="container-x grid gap-4 pb-10 md:grid-cols-2 lg:pb-14">
        <div className="rounded-md bg-secondary-50 p-6 sm:p-8">
          <span className="badge bg-secondary-500 text-white">Introducing</span>
          <h3 className="mt-3 text-2xl font-semibold">New Apple Watch Series 9</h3>
          <p className="mt-1 text-ink-600">Brighter display, double tap, carbon neutral case.</p>
          <p className="mt-2 font-semibold text-secondary-600">{formatBDT(52999)}</p>
          <Link href="/product/apple-watch-series-9" className="btn-primary mt-4">Shop Now <ArrowRight size={14} /></Link>
        </div>
        <div className="rounded-md bg-ink-900 p-6 text-white sm:p-8">
          <span className="badge bg-warning-500 text-ink-900">Introducing New</span>
          <h3 className="mt-3 text-2xl font-semibold">Xiaomi Redmi Note 13 Pro</h3>
          <p className="mt-1 text-white/70">200MP camera, AMOLED display, 67W turbo charging.</p>
          <p className="mt-2 font-semibold text-warning-500">{formatBDT(34999)}</p>
          <Link href="/product/xiaomi-redmi-note-13-pro" className="btn-primary mt-4">Shop Now <ArrowRight size={14} /></Link>
        </div>
      </section>

      {/* Computer Accessories */}
      <section className="container-x pb-10 lg:pb-14">
        <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
          <TabbedProducts
            title="Computer Accessories"
            layout="top"
            tabs={[
              { label: "All Product", category: "all" },
              { label: "Accessories", category: "accessories" },
              { label: "Headphone", category: "headphones" },
              { label: "Gaming", category: "gaming" },
            ]}
            products={products.filter((p) => ["accessories", "headphones", "gaming"].includes(p.category))}
          />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
            <div className="rounded-md bg-warning-50 p-6">
              <h3 className="text-lg font-semibold">Xiaomi True Wireless Earbuds</h3>
              <p className="mt-1 text-sm text-ink-600">Escape the noise, it&apos;s time to hear the magic.</p>
              <p className="mt-2 text-sm">Only for <span className="font-bold">{formatBDT(8999)}</span></p>
              <Link href="/product/xiaomi-buds-4-pro" className="btn-primary mt-4">Shop Now <ArrowRight size={14} /></Link>
            </div>
            <div className="rounded-md bg-secondary-800 p-6 text-white">
              <p className="text-xs font-bold uppercase tracking-wider text-white/70">Summer Sales</p>
              <h3 className="mt-1 text-2xl font-bold">37% Discount</h3>
              <p className="mt-1 text-sm text-white/80">for all smartphone products</p>
              <Link href="/shop?category=smartphone" className="btn-secondary mt-4">Shop Now <ArrowRight size={14} /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* Full-width banner */}
      <section className="container-x pb-10 lg:pb-14">
        <div className="grid items-center gap-6 overflow-hidden rounded-md bg-ink-50 p-6 sm:p-10 lg:grid-cols-2">
          <div>
            <span className="badge bg-secondary-500 text-white">Save up to {formatBDT(30000)}</span>
            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">MacBook Pro</h2>
            <p className="mt-2 max-w-md text-ink-600">
              Apple M3 power for creators and professionals, with official Apple warranty in Bangladesh.
            </p>
            <Link href="/product/macbook-pro-14-m3" className="btn-primary mt-5">Shop Now <ArrowRight size={15} /></Link>
          </div>
          <div className="relative">
            <div className="relative aspect-[16/9] overflow-hidden rounded-md">
              <Image src={bySlug("macbook-pro-14-m3").images[0]} alt="MacBook Pro" fill sizes="640px" className="object-cover" />
            </div>
            <div className="absolute -top-3 right-3">
              <HeroPriceBadge amount={219999} />
            </div>
          </div>
        </div>
      </section>

      {/* Four column lists */}
      <section className="container-x grid gap-8 pb-10 sm:grid-cols-2 lg:pb-14 xl:grid-cols-4">
        {[
          { title: "Flash Sale Today", items: flashSale },
          { title: "Best Sellers", items: bestSellers },
          { title: "Top Rated", items: topRated },
          { title: "New Arrival", items: newArrival },
        ].map((col) => (
          <div key={col.title}>
            <h3 className="text-base font-semibold uppercase tracking-wide">{col.title}</h3>
            <div className="mt-4 space-y-3">
              {col.items.map((p) => <CompactProduct key={p.id} product={p} />)}
            </div>
          </div>
        ))}
      </section>

      {/* Latest News */}
      <section className="bg-ink-50/60 py-10 lg:py-14">
        <div className="container-x">
          <div className="flex items-center justify-between">
            <h2 className="section-title">Latest News</h2>
            <Link href="/blog" className="flex items-center gap-1 text-sm font-medium text-secondary-500 hover:underline">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {blogPosts.slice(0, 3).map((post) => (
              <article key={post.id} className="overflow-hidden rounded-md border border-ink-100 bg-white transition hover:shadow-card">
                <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/9]">
                  <Image src={post.image} alt={post.title} fill sizes="420px" className="object-cover" />
                </Link>
                <div className="p-5">
                  <p className="flex items-center gap-3 text-xs text-ink-500">
                    <span className="flex items-center gap-1"><PackageCheck size={13} /> {post.author}</span>
                    <span>{new Date(post.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                    <span>{post.comments} comments</span>
                  </p>
                  <Link href={`/blog/${post.slug}`} className="mt-2 line-clamp-2 font-semibold leading-snug hover:text-secondary-500">
                    {post.title}
                  </Link>
                  <p className="mt-2 line-clamp-2 text-sm text-ink-600">{post.excerpt}</p>
                  <Link href={`/blog/${post.slug}`} className="btn-outline mt-4">Read More <ArrowRight size={14} /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
