import { withStore } from "@/lib/api";
import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

async function POST_handler(req: NextRequest) {
  const { email, subject, message } = (await req.json()) as {
    email: string; subject: string; message: string;
  };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (!subject?.trim() || !message?.trim()) {
    return NextResponse.json({ error: "Subject and message are required." }, { status: 400 });
  }
  store.supportTickets.push({
    id: `ticket-${Date.now()}`, email, subject: subject.trim(),
    message: message.trim(), at: new Date().toISOString(),
  });
  return NextResponse.json({ ok: true, message: "Message sent. Our support team will reply within 24 hours." });
}

export const POST = withStore(POST_handler, true);
