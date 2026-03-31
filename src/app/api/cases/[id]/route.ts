/**
 * app/api/cases/[id]/route.ts
 * ─────────────────────────────────────────────────────────────
 * GET    /api/cases/:id  — fetch a single case
 * PATCH  /api/cases/:id  — update mutable fields
 * DELETE /api/cases/:id  — delete a case
 * ─────────────────────────────────────────────────────────────
 *
 * PATCH body (JSON) — all fields optional:
 *   {
 *     "lotteryStatus":    "Selected",
 *     "processingStatus": "In Progress",
 *     "finalStatus":      "Approved",
 *     "notes":            "…"
 *   }
 */

import { NextRequest, NextResponse } from "next/server";
import { getCaseById, updateCase, deleteCase } from "@/lib/db/cases";
import { getErrorMessage } from "@/lib/utils";
import { z } from "zod";

// ── Validation schema ──────────────────────────────────────────
const UpdateCaseSchema = z.object({
  lotteryStatus:    z.string().optional(),
  processingStatus: z.string().optional(),
  finalStatus:      z.string().optional(),
  notes:            z.string().optional(),
  employer:         z.string().optional(),
  consultant:       z.string().optional(),
  // email is intentionally excluded — locked to Google account at creation
});

type RouteParams = { params: Promise<{ id: string }> };

// ── GET /api/cases/:id ─────────────────────────────────────────
export async function GET(_req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const c = await getCaseById(id);
    if (!c) return NextResponse.json({ error: "Case not found" }, { status: 404 });
    return NextResponse.json({ data: c }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: getErrorMessage(err) }, { status: 500 });
  }
}

// ── PATCH /api/cases/:id ───────────────────────────────────────
export async function PATCH(req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const existing = await getCaseById(id);
    if (!existing) return NextResponse.json({ error: "Case not found" }, { status: 404 });

    const body = await req.json();
    const parsed = UpdateCaseSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.flatten().fieldErrors },
        { status: 422 }
      );
    }

    const updated = await updateCase(id, parsed.data);
    return NextResponse.json({ data: updated }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: getErrorMessage(err) }, { status: 500 });
  }
}

// ── DELETE /api/cases/:id ──────────────────────────────────────
export async function DELETE(_req: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    const existing = await getCaseById(id);
    if (!existing) return NextResponse.json({ error: "Case not found" }, { status: 404 });

    await deleteCase(id);
    return NextResponse.json({ data: { deleted: true } }, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: getErrorMessage(err) }, { status: 500 });
  }
}

