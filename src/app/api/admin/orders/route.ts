import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, withStore } from "@/lib/api";
import { persistOrder, store } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

async function GET_handler() {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  return NextResponse.json({ orders: store.orders });
}

const NOTES: Record<string, string> = {
  PENDING: "Order moved back to pending.",
  CONFIRMED: "Order confirmed by Zentro team.",
  PACKAGING: "Your order is being packed carefully.",
  ON_THE_ROAD: "Your order is on the way with our delivery partner.",
  DELIVERED: "Delivered. Thank you for shopping with Zentro!",
  CANCELLED: "Order cancelled. Contact support if this was a mistake.",
};

const STATUSES = ["PENDING", "CONFIRMED", "PACKAGING", "ON_THE_ROAD", "DELIVERED", "CANCELLED"];
const PAYMENT_METHODS = ["COD", "BKASH", "NAGAD", "CARD"];
const PAYMENT_STATUSES = ["UNPAID", "PAID", "PENDING_VERIFICATION"];

async function PUT_handler(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const body = await req.json();
  const order = store.orders.find((o) => o.number === body.number);
  if (!order) return NextResponse.json({ error: "Order not found." }, { status: 404 });

  if (body.email !== undefined && !String(body.email).includes("@")) {
    return NextResponse.json({ error: "A valid customer email is required." }, { status: 400 });
  }
  for (const field of ["shipping", "discount", "tax"] as const) {
    if (body[field] !== undefined && (!Number.isFinite(Number(body[field])) || Number(body[field]) < 0)) {
      return NextResponse.json({ error: `${field} must be a non-negative amount.` }, { status: 400 });
    }
  }
  const changes: string[] = [];
  const newStatus: OrderStatus = STATUSES.includes(body.status) ? body.status : order.status;

  // --- Line items + stock adjustment (validate before mutating anything) ---
  let newItems = order.items;
  if (Array.isArray(body.items)) {
    newItems = [];
    for (const line of body.items) {
      const existing = order.items.find((i) => i.productId === line.productId);
      const qty = Math.floor(Number(line.quantity));
      if (!existing || !Number.isFinite(qty) || qty < 0) {
        return NextResponse.json({ error: "Invalid order item quantity." }, { status: 400 });
      }
      if (qty > 0) newItems.push({ ...existing, quantity: qty });
    }
    if (newItems.length === 0) {
      return NextResponse.json({ error: "An order must keep at least one item." }, { status: 400 });
    }
  }
  const wasCancelled = order.status === "CANCELLED";
  const willCancel = newStatus === "CANCELLED";
  const productIds = new Set([...order.items, ...newItems].map((i) => i.productId));
  const stockDeltas: { productId: string; reservedDelta: number }[] = [];
  for (const pid of productIds) {
    const oldQty = order.items.filter((i) => i.productId === pid).reduce((s, i) => s + i.quantity, 0);
    const newQty = newItems.filter((i) => i.productId === pid).reduce((s, i) => s + i.quantity, 0);
    const reservedDelta = (willCancel ? 0 : newQty) - (wasCancelled ? 0 : oldQty);
    if (reservedDelta !== 0) {
      const product = store.products.find((p) => p.id === pid);
      if (product && product.stock - reservedDelta < 0) {
        return NextResponse.json(
          { error: `Not enough stock for ${product.name}: only ${product.stock + (wasCancelled ? 0 : oldQty)} available for this order.` },
          { status: 409 }
        );
      }
      stockDeltas.push({ productId: pid, reservedDelta });
    }
  }
  const itemsChanged = JSON.stringify(newItems.map((i) => [i.productId, i.quantity]))
    !== JSON.stringify(order.items.map((i) => [i.productId, i.quantity]));
  for (const { productId, reservedDelta } of stockDeltas) {
    const product = store.products.find((p) => p.id === productId);
    if (product) { product.stock -= reservedDelta; product.sold += reservedDelta; }
  }
  if (itemsChanged) changes.push("items");
  order.items = newItems;

  // --- Customer / shipping fields ---
  const textFields = ["customerName", "email", "phone", "address", "city", "area", "postalCode", "transactionId", "district"] as const;
  for (const field of textFields) {
    if (body[field] !== undefined && String(body[field]).trim() !== (order[field] || "")) {
      if (field === "email" && !String(body[field]).includes("@")) {
        return NextResponse.json({ error: "A valid customer email is required." }, { status: 400 });
      }
      (order as unknown as Record<string, unknown>)[field] = String(body[field]).trim();
      changes.push(field);
    }
  }

  if ((body.zone === "INSIDE_DHAKA" || body.zone === "OUTSIDE_DHAKA") && body.zone !== order.zone) {
    order.zone = body.zone;
    changes.push("zone");
  }

  // --- Money fields + totals ---
  for (const field of ["shipping", "discount", "tax"] as const) {
    if (body[field] !== undefined) {
      const value = Number(body[field]);
      if (!Number.isFinite(value) || value < 0) {
        return NextResponse.json({ error: `${field} must be a non-negative amount.` }, { status: 400 });
      }
      if (value !== order[field]) { order[field] = value; changes.push(field); }
    }
  }
  order.subtotal = order.items.reduce((s, i) => s + i.price * i.quantity, 0);
  if (order.discount > order.subtotal + order.shipping + order.tax) {
    order.discount = order.subtotal + order.shipping + order.tax;
  }
  order.total = Math.max(0, order.subtotal + order.shipping - order.discount + order.tax);

  // --- Payment + status ---
  if (PAYMENT_METHODS.includes(body.paymentMethod) && body.paymentMethod !== order.paymentMethod) {
    order.paymentMethod = body.paymentMethod;
    changes.push("payment method");
  }
  const statusChanged = newStatus !== order.status;
  order.status = newStatus;
  if (PAYMENT_STATUSES.includes(body.paymentStatus) && body.paymentStatus !== order.paymentStatus) {
    order.paymentStatus = body.paymentStatus;
    changes.push("payment status");
  } else if (statusChanged && newStatus === "DELIVERED" && order.paymentStatus !== "PAID") {
    order.paymentStatus = "PAID";
    changes.push("payment status");
  }

  const now = new Date().toISOString();
  if (statusChanged) {
    order.activity.push({ status: newStatus, note: NOTES[newStatus] || `Status updated to ${newStatus}.`, at: now });
  }
  const editedFields = changes.filter((c) => c !== "items" || itemsChanged);
  if (editedFields.length > 0) {
    order.activity.push({
      status: order.status,
      note: `Order edited by admin (${[...new Set(editedFields)].join(", ")}). New total ৳${order.total.toLocaleString()}.`,
      at: now,
    });
  }

  await persistOrder(order);
  return NextResponse.json({ order });
}

export const GET = withStore(GET_handler);
export const PUT = withStore(PUT_handler, true);
