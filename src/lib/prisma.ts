/**
 * lib/prisma.ts
 * ─────────────────────────────────────────────────────────────
 * Singleton Prisma Client for Next.js (App Router) — Prisma v7.
 *
 * Prisma v7 requires an explicit driver adapter instead of an
 * inline `url` in schema.prisma.  We use @prisma/adapter-libsql
 * which ships a native SQLite driver for Node.js.
 *
 * In development, hot-reload creates many module instances which
 * would each open a new DB connection.  We cache the client on the
 * Node.js global object so only one connection pool is kept alive.
 * ─────────────────────────────────────────────────────────────
 */

import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import path from "path";

function createPrismaClient() {
  let url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL environment variable is not set");

  // libsql requires an absolute file:// URL — convert relative file:. paths
  if (url.startsWith("file:./") || url.startsWith("file:../")) {
    const rel = url.replace(/^file:/, "");
    url = `file:${path.resolve(process.cwd(), rel)}`;
  }

  // For remote Turso/libsql databases, pass the auth token.
  // Guard against empty string — an empty token causes a 401 from Turso.
  const authToken = process.env.TURSO_AUTH_TOKEN?.trim() || undefined;
  const adapter = new PrismaLibSql({ url, ...(authToken ? { authToken } : {}) });

  return new PrismaClient({
    adapter,
    log:
      process.env.NODE_ENV === "development"
        ? ["query", "error", "warn"]
        : ["error"],
  });
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
