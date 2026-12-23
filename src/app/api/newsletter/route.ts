import { withStore } from "@/lib/api";
import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

async function POST_handler(req: NextRequest) {
  const { email } = (await req.json()) as { email: string };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (!store.newsletter.includes(email)) store.newsletter.push(email);
  return NextResponse.json({ ok: true, message: "Subscribed! Welcome to the Zentro newsletter." });
}

export const POST = withStore(POST_handler, true);
