import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE, verifyToken } from "./auth";
import { dbRequestContext, ensureLoaded, persistStore, store } from "./store";
import type { User } from "./types";

export async function currentUser(): Promise<User | null> {
  await ensureLoaded();
  const jar = await cookies();
  const payload = verifyToken(jar.get(SESSION_COOKIE)?.value);
  if (!payload) return null;
  return store.users.find((u) => u.id === payload.sub) ?? null;
}

export function unauthorized() {
  return NextResponse.json({ error: "Please sign in to continue." }, { status: 401 });
}

export function forbidden() {
  return NextResponse.json({ error: "You do not have permission for this action." }, { status: 403 });
}

export async function requireAdmin(): Promise<User | NextResponse> {
  const user = await currentUser();
  if (!user) return unauthorized();
  if (user.role !== "ADMIN") return forbidden();
  return user;
}

type Handler = (req: NextRequest) => Promise<NextResponse>;

/**
 * Wrap an API route handler with the database lifecycle:
 * reload the store from PostgreSQL before handling (when DATABASE_URL is
 * set), and write it back after a successful mutation. Without a database
 * both steps are no-ops and the in-memory store behaves as before.
 */
export function withStore(handler: Handler, mutate = false): Handler {
  return async (req: NextRequest) =>
    dbRequestContext.run({ loaded: false }, async () => {
      await ensureLoaded();
      const ctx = dbRequestContext.getStore();
      if (ctx) ctx.loaded = true;
      const res = await handler(req);
      if (mutate && res.status < 400) {
        await persistStore();
      }
      return res;
    });
}
