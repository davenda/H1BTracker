/**
 * app/api/insights/route.ts
 * ─────────────────────────────────────────────────────────────
 * GET  /api/insights  — aggregate statistics for charts & dashboards
 * ─────────────────────────────────────────────────────────────
 *
 * Response shape:
 *   {
 *     data: {
 *       total:          number,
 *       byCapType:      CapTypeInsight[],
 *       byWageLevel:    WageLevelInsight[],
 *       byLottery:      { name: string; value: number }[],
 *       byFinalStatus:  { name: string; value: number }[],
 *       topEmployers:   RankedItem[],
 *       topConsultants: RankedItem[],
 *     }
 *   }
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getErrorMessage } from "@/lib/utils";
import type {
  CapTypeInsight,
  WageLevelInsight,
  RankedItem,
} from "@/types";

export async function GET() {
  try {
    const cases = await prisma.case.findMany({
      select: {
        capType: true,
        wageLevel: true,
        lotteryStatus: true,
        processingStatus: true,
        finalStatus: true,
        employer: true,
        consultant: true,
      },
    });

    const total = cases.length;

    // ── In-processing count (for funnel) ─────────────────────────
    const inProcessingCount = cases.filter(c =>
      c.processingStatus === "In Progress" || c.processingStatus === "Premium Processing"
    ).length;

    // ── By cap type ──────────────────────────────────────────────
    // Normalize cap type to handle data variations (e.g. "Masters Cap" vs "Master's Cap")
    const normalizeCapType = (t: string): string => {
      const lower = t.toLowerCase().replace(/[^a-z\s]/g, "").trim();
      return lower.includes("master") ? "Master's Cap" : "Regular Cap";
    };
    const capTypeMap = new Map<string, CapTypeInsight>();
    for (const c of cases) {
      const key = normalizeCapType(c.capType);
      const entry = capTypeMap.get(key) ?? {
        name: key,
        Total: 0,
        Selected: 0,
        Approved: 0,
      };
      entry.Total += 1;
      if (c.lotteryStatus === "Selected") entry.Selected += 1;
      if (c.finalStatus === "Approved") entry.Approved += 1;
      capTypeMap.set(key, entry);
    }

    // ── By wage level ────────────────────────────────────────────
    const wageLevelMap = new Map<string, WageLevelInsight>();
    for (const c of cases) {
      const entry = wageLevelMap.get(c.wageLevel) ?? {
        level: c.wageLevel,
        Cases: 0,
        Selected: 0,
        Approved: 0,
      };
      entry.Cases += 1;
      if (c.lotteryStatus === "Selected") entry.Selected += 1;
      if (c.finalStatus === "Approved") entry.Approved += 1;
      wageLevelMap.set(c.wageLevel, entry);
    }

    // ── By lottery status ────────────────────────────────────────
    const lotteryMap = new Map<string, number>();
    for (const c of cases) {
      lotteryMap.set(c.lotteryStatus, (lotteryMap.get(c.lotteryStatus) ?? 0) + 1);
    }

    // ── By final status ──────────────────────────────────────────
    const finalStatusMap = new Map<string, number>();
    for (const c of cases) {
      finalStatusMap.set(c.finalStatus, (finalStatusMap.get(c.finalStatus) ?? 0) + 1);
    }

    // ── Top employers ────────────────────────────────────────────
    const employerMap = new Map<string, RankedItem>();
    for (const c of cases) {
      const entry = employerMap.get(c.employer) ?? {
        name: c.employer,
        Total: 0,
        Selected: 0,
        Approved: 0,
      };
      entry.Total += 1;
      if (c.lotteryStatus === "Selected") entry.Selected += 1;
      if (c.finalStatus === "Approved") entry.Approved += 1;
      employerMap.set(c.employer, entry);
    }

    // ── Top consultants ──────────────────────────────────────────
    const consultantMap = new Map<string, RankedItem>();
    for (const c of cases) {
      const name = (c.consultant && c.consultant.trim() !== "" && c.consultant !== "None Listed") ? c.consultant : "N/A";
      const entry = consultantMap.get(name) ?? {
        name,
        Total: 0,
        Selected: 0,
        Approved: 0,
      };
      entry.Total += 1;
      if (c.lotteryStatus === "Selected") entry.Selected += 1;
      if (c.finalStatus === "Approved") entry.Approved += 1;
      consultantMap.set(name, entry);
    }

    return NextResponse.json(
      {
        data: {
          total,
          inProcessingCount,
          byCapType: [...capTypeMap.values()],
          byWageLevel: [...wageLevelMap.values()].sort((a, b) => {
            const order = ["Level I", "Level II", "Level III", "Level IV"];
            return order.indexOf(a.level) - order.indexOf(b.level);
          }),
          byLottery: [...lotteryMap.entries()].map(([name, value]) => ({ name, value })),
          byFinalStatus: [...finalStatusMap.entries()].map(([name, value]) => ({ name, value })),
          topEmployers: [...employerMap.values()]
            .sort((a, b) => b.Total - a.Total)
            .slice(0, 10),
          topConsultants: [...consultantMap.values()]
            .sort((a, b) => b.Total - a.Total)
            .slice(0, 10),
        },
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json({ error: getErrorMessage(err) }, { status: 500 });
  }
}

