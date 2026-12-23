import { NextResponse } from "next/server";
import { brands, store } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    categories: store.categories.map((c) => ({
      ...c,
      productCount: store.products.filter((p) => p.category === c.slug).length,
    })),
    brands,
  });
}
