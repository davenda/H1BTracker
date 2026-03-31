"use client";

import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { useTheme } from "@/context/theme";
import { STATUS_META } from "@/context/status-meta";

interface DonutChartProps {
  data: { name: string; value: number }[];
  title?: string;
}

export function DonutChart({ data }: DonutChartProps) {
  const { palette } = useTheme();

  const getColor = (name: string) =>
    STATUS_META[name]?.color ?? palette.purple;

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={60}
          outerRadius={95}
          paddingAngle={3}
          dataKey="value"
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={getColor(entry.name)} />
          ))}
        </Pie>
        <Tooltip
          contentStyle={{ background: palette.card, border: `1px solid ${palette.border}`, borderRadius: 8 }}
          labelStyle={{ color: palette.text }}
          itemStyle={{ color: palette.muted }}
        />
        <Legend
          iconType="circle"
          iconSize={8}
          wrapperStyle={{ color: palette.muted, fontSize: 12 }}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}

