import { NextRequest, NextResponse } from "next/server";
import { currentUser, unauthorized, withStore } from "@/lib/api";
import { store } from "@/lib/store";
import type { Address } from "@/lib/types";

export const dynamic = "force-dynamic";

async function GET_handler() {
  const user = await currentUser();
  if (!user) return unauthorized();
  return NextResponse.json({ addresses: store.addresses.filter((a) => a.userId === user.id) });
}

async function POST_handler(req: NextRequest) {
  const user = await currentUser();
  if (!user) return unauthorized();
  const body = (await req.json()) as Partial<Address>;
  if (!body.name?.trim() || !body.address?.trim() || !body.city?.trim()) {
    return NextResponse.json({ error: "Name, address and city are required." }, { status: 400 });
  }
  if (body.isDefault) {
    store.addresses.forEach((a) => { if (a.userId === user.id) a.isDefault = false; });
  }
  if (body.id) {
    const existing = store.addresses.find((a) => a.id === body.id && a.userId === user.id);
    if (!existing) return NextResponse.json({ error: "Address not found." }, { status: 404 });
    Object.assign(existing, body, { userId: user.id });
    return NextResponse.json({ address: existing });
  }
  const address: Address = {
    id: `addr-${Date.now()}`, userId: user.id,
    label: body.label || "Home", name: body.name, phone: body.phone || "",
    address: body.address, city: body.city, area: body.area || "",
    postalCode: body.postalCode || "", zone: body.zone, district: body.district,
    isDefault: !!body.isDefault,
  };
  store.addresses.push(address);
  return NextResponse.json({ address }, { status: 201 });
}

async function DELETE_handler(req: NextRequest) {
  const user = await currentUser();
  if (!user) return unauthorized();
  const id = req.nextUrl.searchParams.get("id");
  const idx = store.addresses.findIndex((a) => a.id === id && a.userId === user.id);
  if (idx === -1) return NextResponse.json({ error: "Address not found." }, { status: 404 });
  store.addresses.splice(idx, 1);
  return NextResponse.json({ ok: true });
}

export const GET = withStore(GET_handler);
export const POST = withStore(POST_handler, true);
export const DELETE = withStore(DELETE_handler, true);
