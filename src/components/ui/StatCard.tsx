"use client";

import { useTheme } from "@/context/theme";

interface StatCardProps {
  label: string;
  value: number | string;
  sub?: string;
  accent?: string; // hex colour for the left border
}

export function StatCard({ label, value, sub, accent }: StatCardProps) {
  const { palette } = useTheme();
  return (
    <div
      style={{
        background: palette.card,
        border: `1px solid ${palette.border}`,
        borderLeft: accent ? `4px solid ${accent}` : `1px solid ${palette.border}`,
      }}
      className="rounded-xl p-5 flex flex-col gap-1"
    >
      <span style={{ color: palette.muted }} className="text-xs font-medium uppercase tracking-wider">
        {label}
      </span>
      <span style={{ color: palette.text }} className="text-3xl font-bold tabular-nums">
        {value}
      </span>
      {sub && (
        <span style={{ color: palette.muted }} className="text-xs">
          {sub}
        </span>
      )}
    </div>
  );
}

