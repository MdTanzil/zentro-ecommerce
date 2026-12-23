import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/api";
import { persistOrder, store } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  return NextResponse.json({ orders: store.orders });
}

const NOTES: Record<string, string> = {
  CONFIRMED: "Order confirmed by Zentro team.",
  PACKAGING: "Your order is being packed carefully.",
  ON_THE_ROAD: "Your order is on the way with our delivery partner.",
  DELIVERED: "Delivered. Thank you for shopping with Zentro!",
  CANCELLED: "Order cancelled. Contact support if this was a mistake.",
};

export async function PUT(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const { number, status, paymentStatus } = (await req.json()) as {
    number: string; status?: OrderStatus; paymentStatus?: string;
  };
  const order = store.orders.find((o) => o.number === number);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  if (status && status !== order.status) {
    if (status === "CANCELLED" && order.status !== "CANCELLED") {
      for (const line of order.items) {
        const product = store.products.find((p) => p.id === line.productId);
        if (product) { product.stock += line.quantity; product.sold -= line.quantity; }
      }
    }
    order.status = status;
    order.activity.push({
      status, note: NOTES[status] || `Status updated to ${status}.`,
      at: new Date().toISOString(),
    });
    if (status === "DELIVERED") order.paymentStatus = "PAID";
  }
  if (paymentStatus) order.paymentStatus = paymentStatus as typeof order.paymentStatus;
  await persistOrder(order);
  return NextResponse.json({ order });
}
