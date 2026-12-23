import { withStore } from "@/lib/api";
import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

async function POST_handler(req: NextRequest) {
  const { code, subtotal } = (await req.json()) as { code: string; subtotal: number };
  const coupon = store.coupons.find((c) => c.code === (code || "").trim().toUpperCase());
  if (!coupon || !coupon.active) {
    return NextResponse.json({ error: "This coupon code is not valid." }, { status: 404 });
  }
  if (subtotal < coupon.minSubtotal) {
    return NextResponse.json(
      { error: `This coupon needs a minimum order of ৳${coupon.minSubtotal.toLocaleString()}.` },
      { status: 400 }
    );
  }
  const discount = coupon.type === "PERCENT"
    ? Math.round((subtotal * coupon.value) / 100)
    : coupon.value;
  return NextResponse.json({ coupon, discount });
}

export const POST = withStore(POST_handler);
