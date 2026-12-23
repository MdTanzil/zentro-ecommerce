import { withStore } from "@/lib/api";
import { NextRequest, NextResponse } from "next/server";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

/**
 * Demo password reset: a real deployment emails a reset link/code.
 * Here we return a demo code so the full flow can be tried end to end.
 */
async function POST_handler(req: NextRequest) {
  const { email } = (await req.json()) as { email: string };
  const user = store.users.find((u) => u.email === (email || "").trim().toLowerCase());
  if (!user) {
    return NextResponse.json({ error: "No account found with this email." }, { status: 404 });
  }
  return NextResponse.json({
    ok: true,
    message: "A verification code has been sent to your email.",
    demoCode: "123456",
  });
}

export const POST = withStore(POST_handler);
