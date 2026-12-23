import { NextResponse } from "next/server";
import { publicUser } from "@/lib/auth";
import { currentUser } from "@/lib/api";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await currentUser();
  return NextResponse.json({ user: user ? publicUser(user) : null });
}
