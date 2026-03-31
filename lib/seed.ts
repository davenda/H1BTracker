/**
 * lib/seed.ts
 * ─────────────────────────────────────────────────────────────
 * Seed the SQLite database with the sample community data.
 * Run with:  npx tsx lib/seed.ts
 * ─────────────────────────────────────────────────────────────
 */

import "dotenv/config";
import { prisma } from "./prisma";

const SAMPLE_DATA = [
  { userId: "seed-01", employer: "Google LLC",              consultant: "Fragomen Del Rey",        wageLevel: "Level IV",  capType: "Regular Cap",  lotteryStatus: "Selected",     processingStatus: "Approved",           finalStatus: "Approved",  notes: "Premium processing filed April 1." },
  { userId: "seed-02", employer: "Microsoft Corporation",   consultant: "Berry Appleman & Leiden", wageLevel: "Level III", capType: "Master's Cap", lotteryStatus: "Selected",     processingStatus: "In Progress",        finalStatus: "Pending",   notes: "Waiting on USCIS decision." },
  { userId: "seed-03", employer: "Amazon Web Services",     consultant: "Ogletree Deakins",        wageLevel: "Level II",  capType: "Regular Cap",  lotteryStatus: "Not Selected", processingStatus: "Not Started",        finalStatus: "Withdrawn", notes: "Will try again next year." },
  { userId: "seed-04", employer: "Apple Inc.",              consultant: "Fragomen Del Rey",        wageLevel: "Level IV",  capType: "Master's Cap", lotteryStatus: "Selected",     processingStatus: "Premium Processing", finalStatus: "Approved",  notes: "Got premium processing approved in 10 days." },
  { userId: "seed-05", employer: "Meta Platforms",          consultant: "Berry Appleman & Leiden", wageLevel: "Level III", capType: "Regular Cap",  lotteryStatus: "Selected",     processingStatus: "RFE Received",       finalStatus: "Pending",   notes: "RFE on specialty occupation, responded." },
  { userId: "seed-06", employer: "Fidelity Investments",    consultant: "Greenberg Traurig",       wageLevel: "Level II",  capType: "Regular Cap",  lotteryStatus: "Pending",      processingStatus: "Not Started",        finalStatus: "Pending",   notes: "Registration submitted March 10." },
  { userId: "seed-07", employer: "Fidelity Investments",    consultant: "Greenberg Traurig",       wageLevel: "Level III", capType: "Master's Cap", lotteryStatus: "Selected",     processingStatus: "In Progress",        finalStatus: "Pending",   notes: "Level III, hoping for approval by July." },
  { userId: "seed-08", employer: "JPMorgan Chase",          consultant: "Ogletree Deakins",        wageLevel: "Level II",  capType: "Regular Cap",  lotteryStatus: "Not Selected", processingStatus: "Not Started",        finalStatus: "Withdrawn", notes: "Second year not selected." },
  { userId: "seed-09", employer: "JPMorgan Chase",          consultant: "Ogletree Deakins",        wageLevel: "Level IV",  capType: "Master's Cap", lotteryStatus: "Selected",     processingStatus: "Premium Processing", finalStatus: "Approved",  notes: "Smooth process with premium." },
  { userId: "seed-10", employer: "Salesforce",              consultant: "Fragomen Del Rey",        wageLevel: "Level III", capType: "Regular Cap",  lotteryStatus: "Selected",     processingStatus: "In Progress",        finalStatus: "Pending",   notes: "" },
  { userId: "seed-11", employer: "Salesforce",              consultant: "Fragomen Del Rey",        wageLevel: "Level II",  capType: "Regular Cap",  lotteryStatus: "Pending",      processingStatus: "Not Started",        finalStatus: "Pending",   notes: "Awaiting lottery results." },
  { userId: "seed-12", employer: "Netflix",                 consultant: "Berry Appleman & Leiden", wageLevel: "Level IV",  capType: "Regular Cap",  lotteryStatus: "Selected",     processingStatus: "In Progress",        finalStatus: "Pending",   notes: "Strong case, Level IV." },
  { userId: "seed-13", employer: "Tesla Inc.",              consultant: "None Listed",             wageLevel: "Level I",   capType: "Regular Cap",  lotteryStatus: "Not Selected", processingStatus: "Not Started",        finalStatus: "Withdrawn", notes: "Level I is tough, exploring other options." },
  { userId: "seed-14", employer: "Tesla Inc.",              consultant: "Ogletree Deakins",        wageLevel: "Level II",  capType: "Master's Cap", lotteryStatus: "Selected",     processingStatus: "In Progress",        finalStatus: "Pending",   notes: "Masters cap helped this year." },
  { userId: "seed-15", employer: "Deloitte Consulting",     consultant: "Greenberg Traurig",       wageLevel: "Level III", capType: "Regular Cap",  lotteryStatus: "Selected",     processingStatus: "RFE Responded",      finalStatus: "Pending",   notes: "RFE on work location, responded with docs." },
  { userId: "seed-16", employer: "Deloitte Consulting",     consultant: "Greenberg Traurig",       wageLevel: "Level II",  capType: "Regular Cap",  lotteryStatus: "Not Selected", processingStatus: "Not Started",        finalStatus: "Withdrawn", notes: "" },
  { userId: "seed-17", employer: "IBM Corporation",         consultant: "Fragomen Del Rey",        wageLevel: "Level II",  capType: "Regular Cap",  lotteryStatus: "Selected",     processingStatus: "In Progress",        finalStatus: "Pending",   notes: "Filed standard processing." },
  { userId: "seed-18", employer: "IBM Corporation",         consultant: "Fragomen Del Rey",        wageLevel: "Level III", capType: "Master's Cap", lotteryStatus: "Selected",     processingStatus: "Premium Processing", finalStatus: "Approved",  notes: "Approved within 2 weeks via premium." },
  { userId: "seed-19", employer: "Uber Technologies",       consultant: "Berry Appleman & Leiden", wageLevel: "Level II",  capType: "Regular Cap",  lotteryStatus: "Pending",      processingStatus: "Not Started",        finalStatus: "Pending",   notes: "" },
  { userId: "seed-20", employer: "Uber Technologies",       consultant: "Berry Appleman & Leiden", wageLevel: "Level III", capType: "Master's Cap", lotteryStatus: "Selected",     processingStatus: "In Progress",        finalStatus: "Pending",   notes: "MS from Carnegie Mellon." },
  { userId: "seed-21", employer: "Stripe Inc.",             consultant: "Ogletree Deakins",        wageLevel: "Level IV",  capType: "Regular Cap",  lotteryStatus: "Selected",     processingStatus: "Premium Processing", finalStatus: "Approved",  notes: "Quick turnaround." },
  { userId: "seed-22", employer: "Stripe Inc.",             consultant: "Ogletree Deakins",        wageLevel: "Level I",   capType: "Regular Cap",  lotteryStatus: "Not Selected", processingStatus: "Not Started",        finalStatus: "Withdrawn", notes: "Level I denied, upgrading job duties." },
  { userId: "seed-23", employer: "Accenture",               consultant: "Greenberg Traurig",       wageLevel: "Level II",  capType: "Regular Cap",  lotteryStatus: "Selected",     processingStatus: "RFE Received",       finalStatus: "Pending",   notes: "RFE on specialty occupation." },
  { userId: "seed-24", employer: "Accenture",               consultant: "Greenberg Traurig",       wageLevel: "Level III", capType: "Master's Cap", lotteryStatus: "Selected",     processingStatus: "In Progress",        finalStatus: "Pending",   notes: "PhD holder, strong case." },
  { userId: "seed-25", employer: "Goldman Sachs",           consultant: "Fragomen Del Rey",        wageLevel: "Level IV",  capType: "Master's Cap", lotteryStatus: "Selected",     processingStatus: "Premium Processing", finalStatus: "Approved",  notes: "Finance role, approved fast." },
  { userId: "seed-26", employer: "Goldman Sachs",           consultant: "Fragomen Del Rey",        wageLevel: "Level III", capType: "Regular Cap",  lotteryStatus: "Selected",     processingStatus: "In Progress",        finalStatus: "Pending",   notes: "" },
  { userId: "seed-27", employer: "Oracle Corporation",      consultant: "Berry Appleman & Leiden", wageLevel: "Level II",  capType: "Regular Cap",  lotteryStatus: "Pending",      processingStatus: "Not Started",        finalStatus: "Pending",   notes: "Fingers crossed!" },
  { userId: "seed-28", employer: "Oracle Corporation",      consultant: "Berry Appleman & Leiden", wageLevel: "Level III", capType: "Master's Cap", lotteryStatus: "Selected",     processingStatus: "In Progress",        finalStatus: "Pending",   notes: "" },
  { userId: "seed-29", employer: "Palantir Technologies",   consultant: "None Listed",             wageLevel: "Level IV",  capType: "Regular Cap",  lotteryStatus: "Selected",     processingStatus: "In Progress",        finalStatus: "Pending",   notes: "Self-represented, strong documentation." },
  { userId: "seed-30", employer: "Palantir Technologies",   consultant: "None Listed",             wageLevel: "Level I",   capType: "Regular Cap",  lotteryStatus: "Not Selected", processingStatus: "Not Started",        finalStatus: "Denied",    notes: "Denied at lottery stage." },
];

async function main() {
  console.log("🌱  Seeding database…");

  // Idempotent: skip seed records that already exist
  for (const data of SAMPLE_DATA) {
    await prisma.case.upsert({
      where: { id: `seed-${data.userId}` },
      create: { id: `seed-${data.userId}`, ...data },
      update: {},
    });
  }

  const count = await prisma.case.count();
  console.log(`✅  Done — ${count} case(s) in database.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

