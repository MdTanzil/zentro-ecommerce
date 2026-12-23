import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, withStore } from "@/lib/api";
import { store } from "@/lib/store";
import { slugify } from "@/lib/utils";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

async function GET_handler() {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  return NextResponse.json({ products: store.products });
}

async function POST_handler(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const body = (await req.json()) as Partial<Product>;
  if (!body.name?.trim() || !body.price || !body.category || !body.brand) {
    return NextResponse.json({ error: "Name, price, category and brand are required." }, { status: 400 });
  }
  if (body.id) {
    const existing = store.products.find((p) => p.id === body.id);
    if (!existing) return NextResponse.json({ error: "Product not found." }, { status: 404 });
    Object.assign(existing, body);
    return NextResponse.json({ product: existing });
  }
  const slug = slugify(body.name);
  if (store.products.some((p) => p.slug === slug)) {
    return NextResponse.json({ error: "A product with this name already exists." }, { status: 409 });
  }
  const product: Product = {
    id: `p-${Date.now()}`, name: body.name.trim(), slug,
    sku: body.sku || `ZNT-${Date.now().toString().slice(-6)}`,
    brand: body.brand, category: body.category,
    price: Number(body.price), oldPrice: body.oldPrice ? Number(body.oldPrice) : null,
    rating: 0, reviewCount: 0, sold: 0, stock: Number(body.stock ?? 10),
    badge: body.badge ?? null,
    images: body.images?.length ? body.images : ["https://images.unsplash.com/photo-1550009158-9ebf69173e03?q=80&w=800&auto=format&fit=crop"],
    colors: body.colors ?? ["#191C1F"], sizes: body.sizes ?? [], tags: body.tags ?? [],
    shortDescription: body.shortDescription || "Official warranty and fast delivery from Zentro.",
    description: body.description || body.shortDescription || "Genuine product with official warranty from Zentro.",
    features: body.features?.length ? body.features : ["Official brand warranty", "Cash on delivery available"],
    specifications: body.specifications ?? { Brand: body.brand },
    featured: !!body.featured, dealEndsAt: null,
    createdAt: new Date().toISOString(),
  };
  store.products.unshift(product);
  return NextResponse.json({ product }, { status: 201 });
}

async function DELETE_handler(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const id = req.nextUrl.searchParams.get("id");
  const idx = store.products.findIndex((p) => p.id === id);
  if (idx === -1) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  store.products.splice(idx, 1);
  return NextResponse.json({ ok: true });
}

export const GET = withStore(GET_handler);
export const POST = withStore(POST_handler, true);
export const DELETE = withStore(DELETE_handler, true);
