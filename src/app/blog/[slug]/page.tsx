"use client";

import { FormEvent, use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, CalendarDays, Facebook, Instagram, MessageCircle, Twitter, User } from "lucide-react";
import { blogPosts as seedBlogPosts } from "@/lib/data";
import type { BlogPost } from "@/lib/types";
import { Breadcrumb } from "@/components/footer";
import { useShop } from "@/components/store-context";

export default function BlogDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const { user, toast } = useShop();
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(seedBlogPosts);
  useEffect(() => {
    fetch("/api/blog").then((r) => r.json()).then((d) => { if (d.posts?.length) setBlogPosts(d.posts); }).catch(() => {});
  }, []);
  const post = blogPosts.find((p) => p.slug === slug);
  const [comments, setComments] = useState([
    { author: "Ariful Islam", date: "2 days ago", text: "Very helpful guide. Bought from Zentro last month, delivery was super fast." },
    { author: "Sharmin Akter", date: "5 days ago", text: "Thanks for explaining in simple language. Waiting for more posts like this." },
  ]);
  const [comment, setComment] = useState("");

  if (!post) notFound();
  const related = blogPosts.filter((p) => p.id !== post.id).slice(0, 3);

  const submitComment = (e: FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    setComments([{ author: user?.name ?? "Guest Reader", date: "Just now", text: comment.trim() }, ...comments]);
    setComment("");
    toast("Comment published.");
  };

  return (
    <>
      <Breadcrumb items={[{ label: "Blog", href: "/blog" }, { label: post.title.slice(0, 42) + "…" }]} />
      <article className="container-x max-w-4xl py-8 lg:py-10">
        <span className="badge bg-primary-500 text-white">{post.category}</span>
        <h1 className="mt-3 text-3xl font-bold leading-tight sm:text-4xl">{post.title}</h1>
        <p className="mt-4 flex flex-wrap items-center gap-4 text-sm text-ink-600">
          <span className="flex items-center gap-1.5"><User size={15} /> {post.author}</span>
          <span className="flex items-center gap-1.5">
            <CalendarDays size={15} /> {new Date(post.date).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}
          </span>
          <span className="flex items-center gap-1.5"><MessageCircle size={15} /> {post.comments + comments.length} comments</span>
        </p>
        <div className="relative mt-6 aspect-[16/8] overflow-hidden rounded-md">
          <Image src={post.image} alt={post.title} fill sizes="900px" className="object-cover" priority />
        </div>
        <div className="mt-7 space-y-5 text-[17px] leading-relaxed text-ink-700">
          <p className="font-medium text-ink-900">{post.excerpt}</p>
          {post.body.map((paragraph, i) => (
            <div key={i}>
              {i === 1 && (
                <blockquote className="my-6 border-l-4 border-primary-500 bg-primary-50 px-5 py-4 font-medium text-ink-900">
                  Genuine products, official warranty and honest pricing — that is the Zentro promise on every order.
                </blockquote>
              )}
              <p>{paragraph}</p>
            </div>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-y border-ink-100 py-4">
          <div className="flex flex-wrap gap-2">
            {post.tags.map((tag) => (
              <Link key={tag} href={`/shop?tag=${encodeURIComponent(tag)}`}
                className="rounded-sm border border-ink-100 px-2.5 py-1 text-xs font-medium transition hover:border-primary-500 hover:text-primary-600">
                {tag}
              </Link>
            ))}
          </div>
          <div className="flex items-center gap-3 text-sm text-ink-600">
            Share:
            <a href="#" aria-label="Share on Facebook" className="hover:text-secondary-500"><Facebook size={16} /></a>
            <a href="#" aria-label="Share on Twitter" className="hover:text-secondary-500"><Twitter size={16} /></a>
            <a href="#" aria-label="Share on Instagram" className="hover:text-secondary-500"><Instagram size={16} /></a>
          </div>
        </div>

        <div className="card mt-8 flex items-center gap-4 p-5">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-primary-500 text-xl font-extrabold text-white">Z</span>
          <div>
            <p className="font-semibold">{post.author}</p>
            <p className="text-sm text-ink-600">
              The Zentro team tests and compares electronics sold in Bangladesh so you can buy with confidence.
            </p>
          </div>
        </div>

        <section className="mt-10">
          <h2 className="text-xl font-semibold">Comments ({comments.length})</h2>
          <div className="mt-5 space-y-5">
            {comments.map((c, i) => (
              <div key={i} className="flex gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary-50 font-bold text-secondary-600">
                  {c.author.charAt(0)}
                </span>
                <div>
                  <p className="text-sm"><strong>{c.author}</strong> <span className="text-ink-400">· {c.date}</span></p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-600">{c.text}</p>
                </div>
              </div>
            ))}
          </div>
          <form onSubmit={submitComment} className="card mt-7 p-5">
            <h3 className="font-semibold">Leave a Comment</h3>
            <textarea value={comment} onChange={(e) => setComment(e.target.value)} required rows={4}
              placeholder="Write your comment..." className="input mt-3 resize-none" />
            <button type="submit" className="btn-primary mt-4">Post Comment <ArrowRight size={14} /></button>
          </form>
        </section>
      </article>

      <section className="bg-ink-50/60 py-10">
        <div className="container-x">
          <h2 className="section-title">Related Posts</h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {related.map((p) => (
              <article key={p.id} className="overflow-hidden rounded-md border border-ink-100 bg-white transition hover:shadow-card">
                <Link href={`/blog/${p.slug}`} className="relative block aspect-[16/9]">
                  <Image src={p.image} alt={p.title} fill sizes="420px" className="object-cover" />
                </Link>
                <div className="p-5">
                  <Link href={`/blog/${p.slug}`} className="line-clamp-2 font-semibold leading-snug hover:text-secondary-500">{p.title}</Link>
                  <Link href={`/blog/${p.slug}`} className="btn-outline mt-4">Read More <ArrowRight size={14} /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
