"use client";

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { useTheme } from "@/context/theme";
import type { RankedItem } from "@/types";

interface RankedBarChartProps {
  data: RankedItem[];
  dataKey?: "Total" | "Selected" | "Approved";
}

export function RankedBarChart({ data, dataKey = "Total" }: RankedBarChartProps) {
  const { palette } = useTheme();
  const colorMap = { Total: palette.purple, Selected: palette.green, Approved: palette.blue };

  return (
    <ResponsiveContainer width="100%" height={Math.max(200, data.length * 36)}>
      <BarChart
        layout="vertical"
        data={data}
        margin={{ top: 0, right: 20, left: 10, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" stroke={palette.border} horizontal={false} />
        <XAxis type="number" tick={{ fill: palette.muted, fontSize: 11 }} />
        <YAxis
          type="category"
          dataKey="name"
          width={130}
          tick={{ fill: palette.muted, fontSize: 11 }}
        />
        <Tooltip
          contentStyle={{ background: palette.card, border: `1px solid ${palette.border}`, borderRadius: 8 }}
          labelStyle={{ color: palette.text }}
          itemStyle={{ color: palette.muted }}
        />
        <Legend wrapperStyle={{ color: palette.muted, fontSize: 12 }} />
        <Bar dataKey="Total"    fill={palette.purple} radius={[0, 4, 4, 0]} />
        <Bar dataKey="Selected" fill={palette.green}  radius={[0, 4, 4, 0]} />
        <Bar dataKey="Approved" fill={palette.blue}   radius={[0, 4, 4, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}

