import { NextResponse } from "next/server";
import { brands, categories, store } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    categories: categories.map((c) => ({
      ...c,
      productCount: store.products.filter((p) => p.category === c.slug).length,
    })),
    brands,
  });
}
