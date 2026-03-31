/**
 * app/api/cases/route.ts
 * ─────────────────────────────────────────────────────────────
 * GET  /api/cases          — list all cases (with optional filters)
 * POST /api/cases          — create a new case (one per userId)
 * ─────────────────────────────────────────────────────────────
 *
 * Query params for GET:
 *   ?lotteryStatus=Selected
 *   ?capType=Master's+Cap
 *   ?search=Google
 *
 * POST body (JSON):
 *   {
 *     "userId":           "uuid",          // required
 *     "employer":         "Google",       // required
 *     "wageLevel":        "Level III",     // required
 *     "capType":          "Regular Cap",   // required
 *     "consultant":       "Fragomen",      // optional
 *     "lotteryStatus":    "Pending",       // optional (default Pending)
 *     "processingStatus": "Not Started",   // optional
 *     "finalStatus":      "Pending",       // optional
 *     "notes":            "…"              // optional
 *   }
 */

import { NextRequest, NextResponse } from "next/server";
import { getAllCases, createCase } from "@/lib/db/cases";
import { getErrorMessage } from "@/lib/utils";
import { z } from "zod";

// ── Validation schema ──────────────────────────────────────────
const CreateCaseSchema = z.object({
  userId:           z.string().min(1),
  email:            z.string().email().optional().or(z.literal("")),
  employer:         z.string().min(1),
  wageLevel:        z.string().min(1),
  capType:          z.string().min(1),
  consultant:       z.string().optional(),
  lotteryStatus:    z.string().optional(),
  processingStatus: z.string().optional(),
  finalStatus:      z.string().optional(),
  selectionDate:    z.string().optional(),
  notes:            z.string().optional(),
});

// ── GET /api/cases ─────────────────────────────────────────────
export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const cases = await getAllCases({
      lotteryStatus: searchParams.get("lotteryStatus") ?? undefined,
      capType:       searchParams.get("capType")       ?? undefined,
      search:        searchParams.get("search")        ?? undefined,
    });

    return NextResponse.json({ data: cases }, { status: 200 });
  } catch (err) {
    return NextResponse.json(
      { error: getErrorMessage(err) },
      { status: 500 }
    );
  }
}

// ── POST /api/cases ────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate
    const parsed = CreateCaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const data = {
      ...parsed.data,
      consultant: parsed.data.consultant?.trim() || "N/A",
      selectionDate: parsed.data.selectionDate ? new Date(parsed.data.selectionDate) : undefined,
    };

    const newCase = await createCase(data);
    return NextResponse.json({ data: newCase }, { status: 201 });
  } catch (err) {
    const msg = getErrorMessage(err);
    const status = msg.includes("already exists") ? 409 : 500;
    return NextResponse.json({ error: msg }, { status });
  }
}

