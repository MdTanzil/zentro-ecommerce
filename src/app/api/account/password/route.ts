import { NextRequest, NextResponse } from "next/server";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { currentUser, unauthorized, withStore } from "@/lib/api";

export const dynamic = "force-dynamic";

async function PUT_handler(req: NextRequest) {
  const user = await currentUser();
  if (!user) return unauthorized();
  const { currentPassword, newPassword } = (await req.json()) as {
    currentPassword: string; newPassword: string;
  };
  if (!verifyPassword(currentPassword || "", user.passwordHash)) {
    return NextResponse.json({ error: "Current password is incorrect." }, { status: 400 });
  }
  if (!newPassword || newPassword.length < 6) {
    return NextResponse.json({ error: "New password must be at least 6 characters." }, { status: 400 });
  }
  user.passwordHash = hashPassword(newPassword);
  return NextResponse.json({ ok: true, message: "Password changed successfully." });
}

export const PUT = withStore(PUT_handler, true);
