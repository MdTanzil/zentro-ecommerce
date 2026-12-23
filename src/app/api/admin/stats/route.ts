import { NextResponse } from "next/server";
import { requireAdmin, withStore } from "@/lib/api";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

async function GET_handler() {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const revenue = store.orders
    .filter((o) => o.status !== "CANCELLED")
    .reduce((s, o) => s + o.total, 0);
  return NextResponse.json({
    stats: {
      revenue,
      orders: store.orders.length,
      pendingOrders: store.orders.filter((o) => o.status === "PENDING").length,
      products: store.products.length,
      customers: store.users.filter((u) => u.role === "CUSTOMER").length,
      lowStock: store.products.filter((p) => p.stock <= 5).length,
    },
    recentOrders: store.orders.slice(0, 8),
    topProducts: [...store.products].sort((a, b) => b.sold - a.sold).slice(0, 5),
  });
}

export const GET = withStore(GET_handler);
