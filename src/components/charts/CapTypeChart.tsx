"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { useTheme } from "@/context/theme";
import type { CapTypeInsight } from "@/types";

interface CapTypeChartProps {
  data: CapTypeInsight[];
}

export function CapTypeChart({ data }: CapTypeChartProps) {
  const { palette } = useTheme();
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke={palette.border} />
        <XAxis dataKey="name" tick={{ fill: palette.muted, fontSize: 12 }} />
        <YAxis tick={{ fill: palette.muted, fontSize: 12 }} />
        <Tooltip
          contentStyle={{ background: palette.card, border: `1px solid ${palette.border}`, borderRadius: 8 }}
          labelStyle={{ color: palette.text }}
          itemStyle={{ color: palette.muted }}
        />
        <Legend wrapperStyle={{ color: palette.muted, fontSize: 12 }} />
        <Bar dataKey="Total" fill={palette.purple} radius={[4, 4, 0, 0]} />
        <Bar dataKey="Selected" fill={palette.green} radius={[4, 4, 0, 0]} />
        <Bar dataKey="Approved" fill={palette.blue} radius={[4, 4, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

