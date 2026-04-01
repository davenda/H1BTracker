/**
 * src/types/index.ts
 * ─────────────────────────────────────────────────────────────
 * Shared TypeScript types & domain constants for the H-1B Tracker.
 * ─────────────────────────────────────────────────────────────
 */

// ── Domain constants ───────────────────────────────────────────
export const WAGE_LEVELS = ["Level I", "Level II", "Level III", "Level IV"] as const;
export const CAP_TYPES = ["Regular Cap", "Master's Cap"] as const;
export const LOTTERY_STATUSES = ["Pending", "Selected", "Not Selected"] as const;
export const PROCESSING_STATUSES = [
  "Not Started",
  "In Progress",
  "Premium Processing",
  "RFE Received",
  "RFE Responded",
] as const;
export const FINAL_STATUSES = ["Not Started", "Pending", "Approved", "Denied", "Withdrawn"] as const;

// ── Unified case status (merges processing + final into one flow) ──
export const CASE_STATUS_MAIN = [
  "Not Started",
  "In Progress",
  "Approved",
  "Denied",
  "Withdrawn",
] as const;

export const CASE_STATUS_RFE = [
  "RFE Received",
  "RFE Responded",
] as const;

export const CASE_STATUSES = [...CASE_STATUS_MAIN, ...CASE_STATUS_RFE] as const;
export type CaseStatus = (typeof CASE_STATUSES)[number];

// Map a unified status → { processingStatus, finalStatus } for DB storage
export function splitCaseStatus(status: CaseStatus): { processingStatus: string; finalStatus: string } {
  switch (status) {
    case "Approved":   return { processingStatus: "In Progress", finalStatus: "Approved" };
    case "Denied":     return { processingStatus: "In Progress", finalStatus: "Denied" };
    case "Withdrawn":  return { processingStatus: "In Progress", finalStatus: "Withdrawn" };
    default:           return { processingStatus: status,        finalStatus: "Pending" };
  }
}

// Reconstruct the unified CaseStatus from the two DB fields
export function mergeCaseStatus(processingStatus: string, finalStatus: string): CaseStatus {
  if (finalStatus === "Approved")  return "Approved";
  if (finalStatus === "Denied")    return "Denied";
  if (finalStatus === "Withdrawn") return "Withdrawn";
  if (CASE_STATUSES.includes(processingStatus as CaseStatus)) return processingStatus as CaseStatus;
  return "Not Started";
}

// ── Derived union types ────────────────────────────────────────
export type WageLevel = (typeof WAGE_LEVELS)[number];
export type CapType = (typeof CAP_TYPES)[number];
export type LotteryStatus = (typeof LOTTERY_STATUSES)[number];
export type ProcessingStatus = (typeof PROCESSING_STATUSES)[number];
export type FinalStatus = (typeof FINAL_STATUSES)[number];

// ── Case domain model (mirrors Prisma Case) ────────────────────
export type H1BCase = {
  id: string;
  userId: string;
  email: string | null;
  employer: string;
  consultant: string | null;
  wageLevel: string;
  capType: string;
  lotteryStatus: string;
  processingStatus: string;
  finalStatus: string;
  selectionDate: string | null;
  notes: string | null;
  createdAt: string; // ISO string from JSON serialization
  updatedAt: string;
};

// ── API response wrappers ──────────────────────────────────────
export type ApiSuccess<T> = { data: T };
export type ApiError = { error: string };
export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ── Form state for creating a case ────────────────────────────
export type CaseFormState = {
  email: string;
  employer: string;
  consultant: string;
  wageLevel: string;
  capType: string;
  lotteryStatus: string;
  processingStatus: string;
  finalStatus: string;
  selectionDate: string;
  notes: string;
};

// ── Insight aggregations ───────────────────────────────────────
export type CapTypeInsight = {
  name: string;
  Total: number;
  Selected: number;
  Approved: number;
};

export type WageLevelInsight = {
  level: string;
  Cases: number;
  Selected: number;
  Approved: number;
};

export type FunnelStage = {
  name: string;
  value: number;
  fill: string;
};

export type RankedItem = {
  name: string;
  Total: number;
  Selected: number;
  Approved: number;
};

