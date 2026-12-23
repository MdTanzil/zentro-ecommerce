import { NextRequest, NextResponse } from "next/server";
import { requireAdmin, withStore } from "@/lib/api";
import { store } from "@/lib/store";
import type { Coupon } from "@/lib/types";

export const dynamic = "force-dynamic";

async function GET_handler() {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  return NextResponse.json({ coupons: store.coupons });
}

async function POST_handler(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const body = (await req.json()) as Partial<Coupon>;
  if (!body.code?.trim() || !body.value) {
    return NextResponse.json({ error: "Code and value are required." }, { status: 400 });
  }
  const code = body.code.trim().toUpperCase();
  if (body.id) {
    const existing = store.coupons.find((c) => c.id === body.id);
    if (!existing) return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
    Object.assign(existing, body, { code });
    return NextResponse.json({ coupon: existing });
  }
  if (store.coupons.some((c) => c.code === code)) {
    return NextResponse.json({ error: "This coupon code already exists." }, { status: 409 });
  }
  const coupon: Coupon = {
    id: `cp-${Date.now()}`, code,
    type: body.type === "FLAT" ? "FLAT" : "PERCENT",
    value: Number(body.value), minSubtotal: Number(body.minSubtotal ?? 0),
    active: body.active !== false,
    description: body.description || "",
  };
  store.coupons.unshift(coupon);
  return NextResponse.json({ coupon }, { status: 201 });
}

async function DELETE_handler(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const id = req.nextUrl.searchParams.get("id");
  const idx = store.coupons.findIndex((c) => c.id === id);
  if (idx === -1) return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
  store.coupons.splice(idx, 1);
  return NextResponse.json({ ok: true });
}

export const GET = withStore(GET_handler);
export const POST = withStore(POST_handler, true);
export const DELETE = withStore(DELETE_handler, true);
