import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, withStore } from "@/lib/api";
import { store } from "@/lib/store";
import { slugify } from "@/lib/utils";
import type { Category } from "@/lib/types";

export const dynamic = "force-dynamic";

function withCounts(c: Category) {
  const products = store.products.filter((p) => p.category === c.slug);
  return {
    ...c,
    productCount: products.length,
    stockValue: products.reduce((s, p) => s + p.price * p.stock, 0),
  };
}

async function GET_handler() {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  return NextResponse.json({ categories: store.categories.map(withCounts) });
}

function validate(body: Partial<Category>, selfId?: string) {
  const name = (body.name || "").trim();
  const slug = slugify(body.slug || name);
  if (!name) return { error: "Category name is required." };
  if (!slug) return { error: "Category slug is required." };
  if (store.categories.some((c) => c.id !== selfId && c.slug === slug)) {
    return { error: "A category with this slug already exists." };
  }
  if (store.categories.some((c) => c.id !== selfId && c.name.toLowerCase() === name.toLowerCase())) {
    return { error: "A category with this name already exists." };
  }
  return { name, slug };
}

async function POST_handler(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const body = (await req.json()) as Partial<Category>;
  const v = validate(body);
  if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });
  const category: Category = {
    id: `c-${Date.now()}`,
    name: v.name,
    slug: v.slug,
    image: body.image?.trim() || "https://images.unsplash.com/photo-1550009158-9ebf69173e03?q=80&w=800&auto=format&fit=crop",
    icon: body.icon?.trim() || "Package",
  };
  store.categories.push(category);
  return NextResponse.json({ category: withCounts(category) }, { status: 201 });
}

async function PUT_handler(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const body = (await req.json()) as Partial<Category>;
  const category = store.categories.find((c) => c.id === body.id);
  if (!category) return NextResponse.json({ error: "Category not found." }, { status: 404 });
  const v = validate(body, category.id);
  if ("error" in v) return NextResponse.json({ error: v.error }, { status: 400 });
  const oldSlug = category.slug;
  category.name = v.name;
  category.slug = v.slug;
  if (body.image?.trim()) category.image = body.image.trim();
  if (body.icon?.trim()) category.icon = body.icon.trim();
  if (oldSlug !== category.slug) {
    for (const p of store.products) {
      if (p.category === oldSlug) p.category = category.slug;
    }
  }
  return NextResponse.json({ category: withCounts(category) });
}

async function DELETE_handler(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const id = req.nextUrl.searchParams.get("id");
  const idx = store.categories.findIndex((c) => c.id === id);
  if (idx === -1) return NextResponse.json({ error: "Category not found." }, { status: 404 });
  const category = store.categories[idx];
  const count = store.products.filter((p) => p.category === category.slug).length;
  if (count > 0) {
    return NextResponse.json(
      { error: `Cannot delete "${category.name}": ${count} product(s) still use this category. Move those products to another category first.` },
      { status: 409 }
    );
  }
  store.categories.splice(idx, 1);
  return NextResponse.json({ ok: true });
}

export const GET = withStore(GET_handler);
export const POST = withStore(POST_handler, true);
export const PUT = withStore(PUT_handler, true);
export const DELETE = withStore(DELETE_handler, true);
