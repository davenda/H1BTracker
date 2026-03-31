/**
 * lib/db/cases.ts
 * ─────────────────────────────────────────────────────────────
 * Database access layer for H-1B Cases.
 * All API routes import from here — keeps Prisma calls out of
 * route handlers and makes the logic easy to unit-test.
 * ─────────────────────────────────────────────────────────────
 */

import { prisma } from "@/lib/prisma";
import type { Case } from "@prisma/client";

// ── Types ─────────────────────────────────────────────────────

export type CreateCaseInput = {
  userId: string;
  email?: string;
  employer: string;
  consultant?: string;
  wageLevel: string;
  capType: string;
  lotteryStatus?: string;
  processingStatus?: string;
  finalStatus?: string;
  selectionDate?: string | Date;
  notes?: string;
};

export type UpdateCaseInput = Partial<
  Pick<
    Case,
    | "lotteryStatus"
    | "processingStatus"
    | "finalStatus"
    | "notes"
    | "employer"
    | "consultant"
  >
>;

export type CaseFilters = {
  lotteryStatus?: string;
  capType?: string;
  search?: string;
};

// ── Queries ────────────────────────────────────────────────────

/**
 * Return all cases, newest first.
 * Optional filters: lotteryStatus, capType, employer/consultant text search.
 */
export async function getAllCases(filters: CaseFilters = {}): Promise<Case[]> {
  const { lotteryStatus, capType, search } = filters;

  return prisma.case.findMany({
    where: {
      ...(lotteryStatus && { lotteryStatus }),
      ...(capType && { capType }),
      ...(search && {
        OR: [
          { employer: { contains: search } },
          { consultant: { contains: search } },
        ],
      }),
    },
    orderBy: { createdAt: "desc" },
  });
}

/** Return a single case by its id. */
export async function getCaseById(id: string): Promise<Case | null> {
  return prisma.case.findUnique({ where: { id } });
}

/** Return the case that belongs to a given userId (one per user). */
export async function getCaseByUserId(userId: string): Promise<Case | null> {
  return prisma.case.findFirst({ where: { userId } });
}

// ── Mutations ──────────────────────────────────────────────────

/** Create a new case (enforces one-per-user). */
export async function createCase(input: CreateCaseInput): Promise<Case> {
  const existing = await getCaseByUserId(input.userId);
  if (existing) {
    throw new Error("A case for this user already exists.");
  }
  return prisma.case.create({ data: input });
}

/** Update mutable fields on an existing case. */
export async function updateCase(
  id: string,
  data: UpdateCaseInput
): Promise<Case> {
  return prisma.case.update({ where: { id }, data });
}

/** Hard-delete a case. */
export async function deleteCase(id: string): Promise<Case> {
  return prisma.case.delete({ where: { id } });
}

// ── Aggregates (used by Insights) ──────────────────────────────

export type InsightStats = {
  total: number;
  selected: number;
  notSelected: number;
  approved: number;
  denied: number;
  byCapType: Record<string, { total: number; selected: number; approved: number }>;
  byWageLevel: Record<string, { total: number; selected: number; approved: number }>;
};

export async function getInsightStats(): Promise<InsightStats> {
  const cases = await getAllCases();

  const byCapType: InsightStats["byCapType"] = {};
  const byWageLevel: InsightStats["byWageLevel"] = {};

  for (const c of cases) {
    // Cap type aggregation
    if (!byCapType[c.capType]) {
      byCapType[c.capType] = { total: 0, selected: 0, approved: 0 };
    }
    byCapType[c.capType].total++;
    if (c.lotteryStatus === "Selected") byCapType[c.capType].selected++;
    if (c.finalStatus === "Approved") byCapType[c.capType].approved++;

    // Wage level aggregation
    if (!byWageLevel[c.wageLevel]) {
      byWageLevel[c.wageLevel] = { total: 0, selected: 0, approved: 0 };
    }
    byWageLevel[c.wageLevel].total++;
    if (c.lotteryStatus === "Selected") byWageLevel[c.wageLevel].selected++;
    if (c.finalStatus === "Approved") byWageLevel[c.wageLevel].approved++;
  }

  return {
    total: cases.length,
    selected: cases.filter((c) => c.lotteryStatus === "Selected").length,
    notSelected: cases.filter((c) => c.lotteryStatus === "Not Selected").length,
    approved: cases.filter((c) => c.finalStatus === "Approved").length,
    denied: cases.filter((c) => c.finalStatus === "Denied").length,
    byCapType,
    byWageLevel,
  };
}

