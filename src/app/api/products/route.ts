import { withStore } from "@/lib/api";
import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

async function GET_handler(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const search = (q.get("search") || "").toLowerCase();
  const category = q.get("category") || "";
  const brandList = (q.get("brands") || "").split(",").filter(Boolean);
  const tag = q.get("tag") || "";
  const min = Number(q.get("min") || 0);
  const max = Number(q.get("max") || Number.MAX_SAFE_INTEGER);
  const sort = q.get("sort") || "popular";
  const page = Math.max(1, Number(q.get("page") || 1));
  const perPage = Math.min(48, Math.max(1, Number(q.get("perPage") || 12)));

  let items = store.products.filter((p) => {
    if (category && p.category !== category) return false;
    if (brandList.length && !brandList.includes(p.brand)) return false;
    if (tag && !p.tags.includes(tag)) return false;
    if (p.price < min || p.price > max) return false;
    if (search && !`${p.name} ${p.brand} ${p.category} ${p.tags.join(" ")}`.toLowerCase().includes(search)) return false;
    return true;
  });

  switch (sort) {
    case "price-asc": items.sort((a, b) => a.price - b.price); break;
    case "price-desc": items.sort((a, b) => b.price - a.price); break;
    case "rating": items.sort((a, b) => b.rating - a.rating); break;
    case "newest": items.sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)); break;
    default: items.sort((a, b) => b.sold - a.sold);
  }

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  items = items.slice((page - 1) * perPage, page * perPage);
  return NextResponse.json({ products: items, total, page, totalPages });
}

export const GET = withStore(GET_handler);
