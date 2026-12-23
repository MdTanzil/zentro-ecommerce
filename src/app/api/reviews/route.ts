import { NextRequest, NextResponse } from "next/server";
import { currentUser, withStore } from "@/lib/api";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

async function GET_handler(req: NextRequest) {
  const productId = req.nextUrl.searchParams.get("productId") || "";
  const reviews = store.reviews
    .filter((r) => r.productId === productId)
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
  return NextResponse.json({ reviews });
}

async function POST_handler(req: NextRequest) {
  const user = await currentUser();
  const { productId, rating, comment } = (await req.json()) as {
    productId: string; rating: number; comment: string;
  };
  const product = store.products.find((p) => p.id === productId);
  if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  if (!rating || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Please choose a star rating." }, { status: 400 });
  }
  if (!comment?.trim()) {
    return NextResponse.json({ error: "Please write a short review." }, { status: 400 });
  }
  const review = {
    id: `rev-${Date.now()}`, productId, userId: user?.id ?? null,
    author: user?.name ?? "Guest Customer",
    rating, comment: comment.trim(), createdAt: new Date().toISOString(),
  };
  store.reviews.unshift(review);
  product.reviewCount += 1;
  product.rating = Math.round(((product.rating * (product.reviewCount - 1) + rating) / product.reviewCount) * 10) / 10;
  return NextResponse.json({ review }, { status: 201 });
}

export const GET = withStore(GET_handler);
export const POST = withStore(POST_handler, true);
