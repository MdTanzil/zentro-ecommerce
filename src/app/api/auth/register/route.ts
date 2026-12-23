import { withStore } from "@/lib/api";
import { NextRequest, NextResponse } from "next/server";
import { hashPassword, publicUser, sessionCookieOptions, SESSION_COOKIE, signToken } from "@/lib/auth";
import { persistUser, store } from "@/lib/store";
import type { User } from "@/lib/types";

export const dynamic = "force-dynamic";

async function POST_handler(req: NextRequest) {
  const { name, email, password } = (await req.json()) as {
    name: string; email: string; password: string;
  };
  if (!name?.trim()) return NextResponse.json({ error: "Name is required." }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (!password || password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
  }
  const normalized = email.trim().toLowerCase();
  if (store.users.some((u) => u.email === normalized)) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }
  const user: User = {
    id: `u-${Date.now()}`, name: name.trim(), email: normalized,
    passwordHash: hashPassword(password), role: "CUSTOMER",
    avatarColor: "#FA8232", createdAt: new Date().toISOString(),
  };
  store.users.push(user);
  await persistUser(user);
  const res = NextResponse.json({ user: publicUser(user) }, { status: 201 });
  res.cookies.set(SESSION_COOKIE, signToken(user), sessionCookieOptions());
  return res;
}

export const POST = withStore(POST_handler, true);
