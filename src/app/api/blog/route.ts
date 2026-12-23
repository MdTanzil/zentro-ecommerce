import { NextResponse } from "next/server";
import { withStore } from "@/lib/api";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

async function GET_handler() {
  return NextResponse.json({ posts: store.blogPosts });
}

export const GET = withStore(GET_handler);
