import { withStore } from "@/lib/api";
import { NextRequest, NextResponse } from "next/server";
import { hashPassword } from "@/lib/auth";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

async function POST_handler(req: NextRequest) {
  const { email, code, password } = (await req.json()) as {
    email: string; code: string; password: string;
  };
  const user = store.users.find((u) => u.email === (email || "").trim().toLowerCase());
  if (!user) return NextResponse.json({ error: "No account found with this email." }, { status: 404 });
  if (code !== "123456") {
    return NextResponse.json({ error: "Invalid verification code." }, { status: 400 });
  }
  if (!password || password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
  }
  user.passwordHash = hashPassword(password);
  return NextResponse.json({ ok: true, message: "Password reset successful. Please sign in." });
}

export const POST = withStore(POST_handler, true);
