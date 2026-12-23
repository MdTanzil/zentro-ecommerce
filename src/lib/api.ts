import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifyToken } from "./auth";
import { store } from "./store";
import type { User } from "./types";

export async function currentUser(): Promise<User | null> {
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
