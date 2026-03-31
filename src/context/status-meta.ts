/**
 * src/context/status-meta.ts
 * Colour mapping for every status label used across Pill
 * components and charts.  Uses raw hex strings so it works
 * without a live palette instance.
 */

export type StatusStyle = { color: string; bg: string };

export const STATUS_META: Record<string, StatusStyle> = {
  Selected:              { color: "#22d3a5", bg: "rgba(34,211,165,0.12)" },
  Approved:              { color: "#22d3a5", bg: "rgba(34,211,165,0.12)" },
  "Not Selected":        { color: "#f87171", bg: "rgba(248,113,113,0.12)" },
  Denied:                { color: "#f87171", bg: "rgba(248,113,113,0.12)" },
  Pending:               { color: "#fbbf24", bg: "rgba(251,191,36,0.12)" },
  "In Progress":         { color: "#60a5fa", bg: "rgba(96,165,250,0.12)" },
  "Premium Processing":  { color: "#7c4dff", bg: "rgba(124,77,255,0.18)" },
  "RFE Received":        { color: "#fb923c", bg: "rgba(251,146,60,0.12)" },
  "RFE Responded":       { color: "#fbbf24", bg: "rgba(251,191,36,0.12)" },
  "Not Started":         { color: "#7b7b9d", bg: "rgba(123,123,157,0.1)" },
  Withdrawn:             { color: "#7b7b9d", bg: "rgba(123,123,157,0.1)" },
};

