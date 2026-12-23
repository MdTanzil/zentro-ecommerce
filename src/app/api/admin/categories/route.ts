import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api";
import { categories, store } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  return NextResponse.json({
    categories: categories.map((c) => ({
      ...c,
      productCount: store.products.filter((p) => p.category === c.slug).length,
      stockValue: store.products
        .filter((p) => p.category === c.slug)
        .reduce((s, p) => s + p.price * p.stock, 0),
    })),
  });
}
