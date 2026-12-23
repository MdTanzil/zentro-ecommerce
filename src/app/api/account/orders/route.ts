import { NextRequest, NextResponse } from "next/server";
import { currentUser, unauthorized, withStore } from "@/lib/api";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

async function GET_handler(req: NextRequest) {
  const user = await currentUser();
  if (!user) return unauthorized();
  const number = req.nextUrl.searchParams.get("number");
  const mine = store.orders.filter((o) => o.userId === user.id || o.email === user.email);
  if (number) {
    const order = mine.find((o) => o.number === number);
    if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
    return NextResponse.json({ order });
  }
  return NextResponse.json({ orders: mine });
}

export const GET = withStore(GET_handler);
