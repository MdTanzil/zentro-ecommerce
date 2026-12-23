import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin, withStore } from "@/lib/api";
import { store } from "@/lib/store";
import { defaultSiteContent, type SiteContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

/** Purge every page that renders Site Content texts. */
function revalidateContentPages() {
  revalidatePath("/", "layout");
  for (const path of ["/", "/about", "/support", "/shop"]) revalidatePath(path);
}

/** Public: current frontend texts (defaults merged with admin edits). */
async function GET_handler() {
  return NextResponse.json({ content: { ...defaultSiteContent, ...store.settings } });
}

/** Admin: save edited frontend texts. Only known string keys are accepted. */
async function PUT_handler(req: NextRequest) {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  const body = (await req.json().catch(() => ({}))) as Partial<SiteContent>;
  for (const key of Object.keys(defaultSiteContent) as (keyof SiteContent)[]) {
    const value = body[key];
    if (typeof value === "string") store.settings[key] = value.slice(0, 2000);
  }
  revalidateContentPages();
  return NextResponse.json({ content: { ...defaultSiteContent, ...store.settings } });
}

/** Admin: reset all frontend texts to the defaults. */
async function DELETE_handler() {
  const admin = await requireAdmin();
  if (admin instanceof NextResponse) return admin;
  store.settings = { ...defaultSiteContent };
  revalidateContentPages();
  return NextResponse.json({ content: { ...defaultSiteContent } });
}

export const GET = withStore(GET_handler);
export const PUT = withStore(PUT_handler, true);
export const DELETE = withStore(DELETE_handler, true);
