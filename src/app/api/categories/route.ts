import { withStore } from "@/lib/api";
import { NextResponse } from "next/server";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

async function GET_handler() {
  return NextResponse.json({
    categories: store.categories.map((c) => ({
      ...c,
      productCount: store.products.filter((p) => p.category === c.slug).length,
    })),
    brands: store.brands,
  });
}

export const GET = withStore(GET_handler);
