import { NextResponse } from "next/server";
import { publicUser } from "@/lib/auth";
import { requireAdmin } from "@/lib/api";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const customers = store.users.map((u) => {
    const orders = store.orders.filter((o) => o.userId === u.id || o.email === u.email);
    return {
      ...publicUser(u),
      orderCount: orders.length,
      totalSpent: orders.filter((o) => o.status !== "CANCELLED").reduce((s, o) => s + o.total, 0),
    };
  });
  return NextResponse.json({ customers });
}
