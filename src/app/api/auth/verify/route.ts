import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

/** Demo email verification: any account verifies with code 123456. */
export async function POST(req: NextRequest) {
  const { code } = (await req.json()) as { code: string };
  if (code !== "123456") {
    return NextResponse.json({ error: "Invalid verification code. Try 123456 for the demo." }, { status: 400 });
  }
  return NextResponse.json({ ok: true, message: "Email verified successfully." });
}
