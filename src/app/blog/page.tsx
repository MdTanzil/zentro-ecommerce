"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, MessageCircle, Search, User } from "lucide-react";
import { blogPosts as seedBlogPosts } from "@/lib/data";
import type { BlogPost } from "@/lib/types";
import { useShop } from "@/components/store-context";
import { Breadcrumb } from "@/components/footer";
import { EmptyState, Pagination } from "@/components/ui";

const PER_PAGE = 6;

function BlogInner() {
  const { categories } = useShop();
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(seedBlogPosts);
  useEffect(() => {
    fetch("/api/blog").then((r) => r.json()).then((d) => { if (d.posts?.length) setBlogPosts(d.posts); }).catch(() => {});
  }, []);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => blogPosts.filter((p) => {
    if (category && p.category !== category) return false;
    const q = search.toLowerCase();
    return !q || `${p.title} ${p.excerpt} ${p.tags.join(" ")}`.toLowerCase().includes(q);
  }), [search, category, blogPosts]);

  const blogCategories = [...new Set(blogPosts.map((p) => p.category))];
  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const pagePosts = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  return (
    <>
      <Breadcrumb items={[{ label: "Blog" }]} />
      <div className="container-x grid items-start gap-8 py-8 lg:grid-cols-[300px_1fr] lg:py-10">
        <aside className="space-y-7">
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide">Search</h3>
            <div className="relative mt-3">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-400" />
              <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search articles..." className="input pl-9" aria-label="Search blog" />
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide">Blog Category</h3>
            <div className="mt-3 space-y-2">
              <button onClick={() => { setCategory(""); setPage(1); }}
                className={`block w-full rounded-sm px-3 py-2 text-left text-sm font-medium transition ${!category ? "bg-primary-500 text-white" : "hover:bg-ink-50"}`}>
                All Articles
              </button>
              {blogCategories.map((c) => (
                <button key={c} onClick={() => { setCategory(c); setPage(1); }}
                  className={`block w-full rounded-sm px-3 py-2 text-left text-sm font-medium transition ${category === c ? "bg-primary-500 text-white" : "hover:bg-ink-50"}`}>
                  {c}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wide">Shop Categories</h3>
            <div className="mt-3 space-y-2">
              {categories.slice(0, 6).map((c) => (
                <Link key={c.slug} href={`/shop?category=${c.slug}`} className="block rounded-sm px-3 py-2 text-sm transition hover:bg-ink-50 hover:text-primary-600">
                  {c.name}
                </Link>
              ))}
            </div>
          </div>
          <div className="rounded-md bg-secondary-800 p-5 text-white">
            <h3 className="font-semibold">Weekly Tech Deals</h3>
            <p className="mt-1 text-sm text-white/75">Subscribe from the footer and never miss a price drop.</p>
            <Link href="/shop" className="btn-primary mt-4">Shop Deals <ArrowRight size={14} /></Link>
          </div>
        </aside>

        <div>
          <h1 className="text-2xl font-semibold">Zentro Blog</h1>
          <p className="mt-1 text-ink-600">Buying guides, comparisons and tech tips for Bangladesh.</p>
          {pagePosts.length === 0 ? (
            <div className="mt-6">
              <EmptyState title="No articles found" body="Try a different search or category." />
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {pagePosts.map((post) => (
                <article key={post.id} className="overflow-hidden rounded-md border border-ink-100 bg-white transition hover:shadow-card">
                  <Link href={`/blog/${post.slug}`} className="relative block aspect-[16/9]">
                    <Image src={post.image} alt={post.title} fill sizes="480px" className="object-cover" />
                    <span className="badge absolute left-3 top-3 bg-primary-500 text-white">{post.category}</span>
                  </Link>
                  <div className="p-5">
                    <p className="flex flex-wrap items-center gap-3 text-xs text-ink-500">
                      <span className="flex items-center gap-1"><User size={13} /> {post.author}</span>
                      <span className="flex items-center gap-1"><CalendarDays size={13} /> {new Date(post.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</span>
                      <span className="flex items-center gap-1"><MessageCircle size={13} /> {post.comments}</span>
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
          )}
          <div className="mt-8">
            <Pagination page={page} totalPages={totalPages} onChange={setPage} />
          </div>
        </div>
      </div>
    </>
  );
}

export default function BlogPage() {
  return (
    <Suspense fallback={<div className="container-x py-16 text-center text-ink-600">Loading blog...</div>}>
      <BlogInner />
    </Suspense>
  );
}
