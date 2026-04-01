/**
 * prisma/migrate-final-status.mjs
 * ─────────────────────────────────────────────────────────────
 * One-time migration: update all Case records where finalStatus
 * is "Pending" → "Not Started".
 *
 * Run once against the live database BEFORE or AFTER deploying
 * the code that changes the default to "Not Started":
 *
 *   DATABASE_URL=<url> TURSO_AUTH_TOKEN=<token> node prisma/migrate-final-status.mjs
 *
 * Safe to re-run — it is idempotent.
 * ─────────────────────────────────────────────────────────────
 */

import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import "dotenv/config";

const url = process.env.DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url) throw new Error("DATABASE_URL is not set");
if (!authToken) throw new Error("TURSO_AUTH_TOKEN is not set");

const adapter = new PrismaLibSql({ url, authToken });
const prisma = new PrismaClient({ adapter });

async function main() {
  const result = await prisma.case.updateMany({
    where: { finalStatus: "Pending" },
    data:  { finalStatus: "Not Started" },
  });
  console.log(`Migration complete. Updated ${result.count} record(s) from "Pending" → "Not Started".`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
