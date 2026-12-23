import { NextRequest, NextResponse } from "next/server";
import { currentUser, withStore } from "@/lib/api";
import { dbEnabled, persistOrder, store } from "@/lib/store";
import type { Order } from "@/lib/types";
import { isValidBdPhone } from "@/lib/bd-address";

export const dynamic = "force-dynamic";

/** Track an order by number + email. */
async function GET_handler(req: NextRequest) {
  const number = (req.nextUrl.searchParams.get("number") || "").trim().toUpperCase();
  const email = (req.nextUrl.searchParams.get("email") || "").trim().toLowerCase();
  if (!number || !email) {
    return NextResponse.json({ error: "Order ID and email are required." }, { status: 400 });
  }
  const numericId = Number(number.replace(/^#/, ""));
  const order = store.orders.find(
    (o) =>
      (o.number.toUpperCase() === number ||
        (Number.isInteger(numericId) && o.seqId === numericId)) &&
      o.email.toLowerCase() === email
  );
  if (!order) {
    return NextResponse.json({ error: "No order found with that ID and email." }, { status: 404 });
  }
  return NextResponse.json({ order });
}

interface OrderBody {
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  area: string;
  postalCode: string;
  zone?: "INSIDE_DHAKA" | "OUTSIDE_DHAKA";
  district?: string;
  paymentMethod: Order["paymentMethod"];
  transactionId?: string;
  couponCode?: string | null;
  items: { productId: string; quantity: number; variant?: string }[];
}

async function POST_handler(req: NextRequest) {
  const body = (await req.json()) as OrderBody;
  const required = ["customerName", "email", "phone", "address", "city", "area"] as const;
  for (const field of required) {
    if (!body[field]?.trim()) {
      return NextResponse.json({ error: `${field} is required.` }, { status: 400 });
    }
  }
  if (!isValidBdPhone(body.phone || "")) {
    return NextResponse.json({ error: "Please enter a valid Bangladeshi mobile number (01XXXXXXXXX)." }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.email)) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (!body.items?.length) {
    return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
  }
  if ((body.paymentMethod === "BKASH" || body.paymentMethod === "NAGAD") && !body.transactionId?.trim()) {
    return NextResponse.json({ error: "Please enter your bKash/Nagad transaction ID." }, { status: 400 });
  }

  const items = [];
  for (const line of body.items) {
    const product = store.products.find((p) => p.id === line.productId);
    if (!product) return NextResponse.json({ error: "One of the products no longer exists." }, { status: 400 });
    if (product.stock < line.quantity) {
      return NextResponse.json({ error: `Only ${product.stock} left in stock for ${product.name}.` }, { status: 400 });
    }
    items.push({
      productId: product.id, name: product.name, slug: product.slug,
      image: product.images[0], price: product.price,
      quantity: Math.max(1, line.quantity), variant: line.variant,
    });
  }

  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  let discount = 0;
  let couponCode: string | null = null;
  if (body.couponCode) {
    const coupon = store.coupons.find(
      (c) => c.code === body.couponCode!.toUpperCase() && c.active
    );
    if (coupon && subtotal >= coupon.minSubtotal) {
      discount = coupon.type === "PERCENT"
        ? Math.round((subtotal * coupon.value) / 100)
        : coupon.value;
      couponCode = coupon.code;
    }
  }
  const zone = body.zone === "OUTSIDE_DHAKA" ? "OUTSIDE_DHAKA" : "INSIDE_DHAKA";
  const charge = (v: string, fallback: number) => {
    const n = Number(v);
    return Number.isFinite(n) && n >= 0 ? n : fallback;
  };
  const freeOver = charge(store.settings.freeShippingThreshold, 5000);
  const zoneCharge = zone === "INSIDE_DHAKA"
    ? charge(store.settings.shippingInsideDhaka, 60)
    : charge(store.settings.shippingOutsideDhaka, 120);
  const shipping = freeOver > 0 && subtotal - discount >= freeOver ? 0 : zoneCharge;
  const tax = 0;
  const total = subtotal - discount + shipping + tax;

  for (const line of items) {
    const product = store.products.find((p) => p.id === line.productId)!;
    product.stock -= line.quantity;
    product.sold += line.quantity;
  }

  const user = await currentUser();
  const number = `ZNT${++store.orderSeq}`;
  const now = new Date();
  const order: Order = {
    seqId: dbEnabled() ? 0 : store.nextOrderId++, // Postgres autoincrement assigns it on persist
    id: `ord-${number}`, number,
    userId: user?.id ?? null,
    email: body.email.trim().toLowerCase(),
    customerName: body.customerName.trim(),
    phone: body.phone.trim(),
    address: body.address.trim(),
    city: body.city.trim(), area: body.area.trim(),
    zone, district: (body.district || (zone === "INSIDE_DHAKA" ? "Dhaka" : body.city)).trim(),
    postalCode: (body.postalCode || "").trim(),
    items, subtotal, shipping, discount, tax, total, couponCode,
    paymentMethod: body.paymentMethod,
    paymentStatus: body.paymentMethod === "COD" ? "UNPAID" : "PENDING_VERIFICATION",
    transactionId: body.transactionId?.trim(),
    status: "PENDING",
    activity: [{ status: "PENDING", note: "Order placed successfully. We will call to confirm.", at: now.toISOString() }],
    createdAt: now.toISOString(),
    expectedAt: new Date(now.getTime() + 3 * 86400000).toISOString(),
  };
  store.orders.unshift(order);
  await persistOrder(order);
  return NextResponse.json({ order }, { status: 201 });
}

export const GET = withStore(GET_handler);
export const POST = withStore(POST_handler, true);
