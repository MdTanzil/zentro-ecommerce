import { NextRequest, NextResponse } from "next/server";
import { publicUser } from "@/lib/auth";
import { currentUser, unauthorized } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function PUT(req: NextRequest) {
  const user = await currentUser();
  if (!user) return unauthorized();
  const { name, phone } = (await req.json()) as { name?: string; phone?: string };
  if (name?.trim()) user.name = name.trim();
  if (phone !== undefined) user.phone = phone.trim();
  return NextResponse.json({ user: publicUser(user) });
}
