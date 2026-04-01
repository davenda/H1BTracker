import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const url = process.env.DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url) throw new Error("DATABASE_URL is not set");
if (!authToken) throw new Error("TURSO_AUTH_TOKEN is not set");

const adapter = new PrismaLibSql({ url, authToken });
const prisma = new PrismaClient({ adapter });

async function main() {
  const { count } = await prisma.case.deleteMany({
    where: { userId: { startsWith: "seed-user-" } },
  });
  console.log(`Deleted ${count} seed cases.`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
