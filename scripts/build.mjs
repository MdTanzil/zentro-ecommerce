/**
 * Build pipeline.
 *
 * With DATABASE_URL (Neon/PostgreSQL): generate the Prisma client, push the
 * schema and run the idempotent seed, then build Next.js. Schema push and
 * seed run against the direct (non-pooled) Neon endpoint derived from the
 * pooled connection string, which is what Prisma recommends for DDL; the
 * running app keeps using the pooled DATABASE_URL. DIRECT_URL, if set,
 * overrides the derivation. Any database step failing fails the build, so a
 * broken database never replaces the working deployment.
 *
 * Without DATABASE_URL: build exactly as before on the in-memory seed store.
 */
import { execSync } from "node:child_process";

function run(cmd, env = process.env) {
  console.log(`\n$ ${cmd}`);
  execSync(cmd, { stdio: "inherit", env });
}

function directUrl(pooled) {
  if (process.env.DIRECT_URL) return process.env.DIRECT_URL;
  try {
    const url = new URL(pooled);
    url.hostname = url.hostname.replace("-pooler.", ".");
    url.searchParams.delete("pgbouncer");
    url.searchParams.delete("connection_limit");
    return url.toString();
  } catch {
    return pooled;
  }
}

const databaseUrl = process.env.DATABASE_URL;

if (databaseUrl) {
  run("npx prisma generate");
  const directEnv = { ...process.env, DATABASE_URL: directUrl(databaseUrl) };
  run("npx prisma db push --skip-generate", directEnv);
  run("npx tsx prisma/seed.ts", directEnv);
} else {
  console.log("DATABASE_URL not set: building with in-memory seed store.");
  try {
    run("npx prisma generate");
  } catch {
    console.log("prisma generate skipped, using seed-data fallback");
  }
}

run("npx next build");
