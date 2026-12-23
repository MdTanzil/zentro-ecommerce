import { withStore } from "@/lib/api";
import { NextRequest, NextResponse } from "next/server";
import { publicUser, sessionCookieOptions, SESSION_COOKIE, signToken, verifyPassword } from "@/lib/auth";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

async function POST_handler(req: NextRequest) {
  const { email, password } = (await req.json()) as { email: string; password: string };
  const user = store.users.find((u) => u.email === (email || "").trim().toLowerCase());
  if (!user || !verifyPassword(password || "", user.passwordHash)) {
    return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
  }
  const res = NextResponse.json({ user: publicUser(user) });
  res.cookies.set(SESSION_COOKIE, signToken(user), sessionCookieOptions());
  return res;
}

export const POST = withStore(POST_handler);
