import { NextResponse } from "next/server";
import { publicUser } from "@/lib/auth";
import { currentUser, withStore } from "@/lib/api";

export const dynamic = "force-dynamic";

async function GET_handler() {
  const user = await currentUser();
  return NextResponse.json({ user: user ? publicUser(user) : null });
}

export const GET = withStore(GET_handler);
