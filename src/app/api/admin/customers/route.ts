import { NextRequest, NextResponse } from "next/server";
import { hashPassword, publicUser } from "@/lib/auth";
import { requireAdmin, withStore } from "@/lib/api";
import { persistUser, store } from "@/lib/store";
import type { Role, User } from "@/lib/types";

export const dynamic = "force-dynamic";

function customerRow(u: User) {
  const orders = store.orders.filter((o) => o.userId === u.id || o.email === u.email);
  const address = store.addresses.find((a) => a.userId === u.id && a.isDefault)
    || store.addresses.find((a) => a.userId === u.id);
  return {
    ...publicUser(u),
    address: address
      ? [address.address, address.area, address.district ?? address.city, address.postalCode].filter(Boolean).join(", ")
      : "",
    addressParts: address
      ? {
          zone: address.zone ?? "INSIDE_DHAKA",
          address: address.address,
          area: address.area,
          district: address.district ?? address.city,
          postalCode: address.postalCode,
        }
      : null,
    orderCount: orders.length,
    totalSpent: orders.filter((o) => o.status !== "CANCELLED").reduce((s, o) => s + o.total, 0),
  };
}

async function GET_handler() {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  return NextResponse.json({ customers: store.users.map(customerRow) });
}

interface AddressParts {
  zone?: string; address?: string; area?: string; district?: string; postalCode?: string;
}

function saveAddress(user: User, addressText?: string, parts?: AddressParts | null) {
  if (parts && typeof parts === "object") {
    const line = String(parts.address || "").trim();
    const existing = store.addresses.find((a) => a.userId === user.id && a.isDefault)
      || store.addresses.find((a) => a.userId === user.id);
    if (!line && !parts.area && !parts.district) {
      if (existing) store.addresses.splice(store.addresses.indexOf(existing), 1);
      return;
    }
    const zone = parts.zone === "OUTSIDE_DHAKA" ? "OUTSIDE_DHAKA" : "INSIDE_DHAKA";
    const district = String(parts.district || (zone === "INSIDE_DHAKA" ? "Dhaka" : "")).trim();
    const record = {
      address: line,
      area: String(parts.area || "").trim(),
      district,
      zone: zone as "INSIDE_DHAKA" | "OUTSIDE_DHAKA",
      city: zone === "INSIDE_DHAKA" ? "Dhaka" : district,
      postalCode: String(parts.postalCode || "").trim(),
      name: user.name,
      phone: user.phone || existing?.phone || "",
    };
    if (existing) Object.assign(existing, record);
    else store.addresses.push({ id: `addr-${Date.now()}`, userId: user.id, label: "Home", isDefault: true, ...record });
    return;
  }
  if (addressText === undefined) return;
  const text = addressText.trim();
  const existing = store.addresses.find((a) => a.userId === user.id && a.isDefault)
    || store.addresses.find((a) => a.userId === user.id);
  if (!text) {
    if (existing) store.addresses.splice(store.addresses.indexOf(existing), 1);
    return;
  }
  if (existing) {
    existing.address = text;
    existing.name = user.name;
    existing.phone = user.phone || existing.phone;
  } else {
    store.addresses.push({
      id: `addr-${Date.now()}`, userId: user.id, label: "Home",
      name: user.name, phone: user.phone || "", address: text,
      city: "Dhaka", area: "", postalCode: "", isDefault: true,
    });
  }
}

const AVATAR_COLORS = ["#FA8232", "#2DA5F3", "#2DB224", "#7C3AED", "#DB2777", "#0F766E"];

async function POST_handler(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const body = await req.json();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");
  if (!name || !email.includes("@")) {
    return NextResponse.json({ error: "Name and a valid email are required." }, { status: 400 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
  }
  if (store.users.some((u) => u.email === email)) {
    return NextResponse.json({ error: "A customer with this email already exists." }, { status: 409 });
  }
  const user: User = {
    id: `u-${Date.now()}`, name, email,
    passwordHash: hashPassword(password),
    role: body.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
    phone: String(body.phone || "").trim() || undefined,
    avatarColor: AVATAR_COLORS[store.users.length % AVATAR_COLORS.length],
    createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  saveAddress(user, body.address, body.addressParts);
  await persistUser(user);
  return NextResponse.json({ customer: customerRow(user) }, { status: 201 });
}

async function PUT_handler(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const body = await req.json();
  const user = store.users.find((u) => u.id === body.id);
  if (!user) return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  if (!name || !email.includes("@")) {
    return NextResponse.json({ error: "Name and a valid email are required." }, { status: 400 });
  }
  if (store.users.some((u) => u.id !== user.id && u.email === email)) {
    return NextResponse.json({ error: "Another customer already uses this email." }, { status: 409 });
  }
  const role: Role = body.role === "ADMIN" ? "ADMIN" : "CUSTOMER";
  if (user.role === "ADMIN" && role !== "ADMIN") {
    if (user.id === admin.id) {
      return NextResponse.json({ error: "You cannot demote your own admin account." }, { status: 409 });
    }
    if (store.users.filter((u) => u.role === "ADMIN").length <= 1) {
      return NextResponse.json({ error: "Cannot demote the last admin account." }, { status: 409 });
    }
  }
  if (body.password) {
    if (String(body.password).length < 6) {
      return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
    }
    user.passwordHash = hashPassword(String(body.password));
  }
  user.name = name;
  user.email = email;
  user.phone = String(body.phone || "").trim() || undefined;
  user.role = role;
  saveAddress(user, body.address, body.addressParts);
  await persistUser(user);
  return NextResponse.json({ customer: customerRow(user) });
}

async function DELETE_handler(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const id = req.nextUrl.searchParams.get("id");
  const idx = store.users.findIndex((u) => u.id === id);
  if (idx === -1) return NextResponse.json({ error: "Customer not found." }, { status: 404 });
  const user = store.users[idx];
  if (user.id === admin.id) {
    return NextResponse.json({ error: "You cannot delete your own account." }, { status: 409 });
  }
  if (user.role === "ADMIN" && store.users.filter((u) => u.role === "ADMIN").length <= 1) {
    return NextResponse.json({ error: "Cannot delete the last admin account." }, { status: 409 });
  }
  const orderCount = store.orders.filter((o) => o.userId === user.id || o.email === user.email).length;
  if (orderCount > 0) {
    return NextResponse.json(
      { error: `Cannot delete ${user.name}: they have ${orderCount} order(s) on record.` },
      { status: 409 }
    );
  }
  store.users.splice(idx, 1);
  store.addresses = store.addresses.filter((a) => a.userId !== user.id);
  return NextResponse.json({ ok: true });
}

export const GET = withStore(GET_handler);
export const POST = withStore(POST_handler, true);
export const PUT = withStore(PUT_handler, true);
export const DELETE = withStore(DELETE_handler, true);
