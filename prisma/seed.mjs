import { PrismaClient } from "@prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const url = process.env.DATABASE_URL;
const authToken = process.env.TURSO_AUTH_TOKEN;

if (!url) throw new Error("DATABASE_URL is not set");
if (!authToken) throw new Error("TURSO_AUTH_TOKEN is not set");

const adapter = new PrismaLibSql({ url, authToken });
const prisma = new PrismaClient({ adapter });

const employers = [
  "Google LLC", "Amazon.com Services", "Microsoft Corporation",
  "Meta Platforms", "Apple Inc.", "Salesforce Inc.", "Oracle America",
  "IBM Corporation", "Deloitte Consulting", "Accenture LLP",
  "Infosys BPO", "Tata Consultancy Services", "Wipro LLC",
  "Cognizant Technology", "HCL America", "Capgemini America",
  "JPMorgan Chase", "Bank of America", "Citibank NA",
  "Goldman Sachs", "Wells Fargo Bank", "Uber Technologies",
  "Airbnb Inc.", "Stripe Inc.", "Lyft Inc.",
  "Databricks Inc.", "Snowflake Inc.", "Palantir Technologies",
  "Nvidia Corporation", "Intel Corporation",
];

const consultants = [
  "Murthy Law Firm", "Fragomen LLP", "Berry Appleman & Leiden",
  "Ogletree Deakins", "Greenberg Traurig", null, null, null,
];

const wageLevels = ["Level I", "Level II", "Level III", "Level IV"];
const capTypes = ["Regular Cap", "Regular Cap", "Regular Cap", "Masters Cap"];

const seed = employers.map((employer, i) => ({
  userId: `seed-user-${String(i + 1).padStart(3, "0")}`,
  email: `applicant${i + 1}@example.com`,
  employer,
  consultant: consultants[i % consultants.length],
  wageLevel: wageLevels[i % wageLevels.length],
  capType: capTypes[i % capTypes.length],
  lotteryStatus: i % 3 === 0 ? "Selected" : "Pending",
  processingStatus: "Not Started",
  finalStatus: "Pending",
}));

async function main() {
  console.log(`Seeding ${seed.length} cases...`);
  let created = 0;
  for (const data of seed) {
    const existing = await prisma.case.findFirst({ where: { userId: data.userId } });
    if (!existing) {
      await prisma.case.create({ data });
      created++;
    }
  }
  console.log(`Done. Created ${created} new cases (skipped ${seed.length - created} duplicates).`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
