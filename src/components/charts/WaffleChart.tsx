"use client";
import { useState } from "react";
import { useTheme } from "@/context/theme";

interface WaffleItem { name: string; value: number; fill: string; }
interface WaffleChartProps { data: WaffleItem[]; total: number; }

export function WaffleChart({ data, total }: WaffleChartProps) {
  const { palette: C } = useTheme();
  const COLS = 10, ROWS = 10, CELLS = COLS * ROWS;
  const [hovered, setHovered] = useState<string | null>(null);

  const cells: string[] = [];
  let filled = 0;
  data.forEach(d => {
    const count = Math.round((d.value / Math.max(total, 1)) * CELLS);
    for (let i = 0; i < count && filled < CELLS; i++, filled++) cells.push(d.fill);
  });
  while (cells.length < CELLS) cells.push(C.border);

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${COLS}, 1fr)`, gap: 3, marginBottom: 16 }}>
        {cells.map((color, i) => (
          <div key={i} style={{
            aspectRatio: "1", borderRadius: 3, background: color,
            opacity: hovered !== null && hovered !== color ? 0.3 : 1,
            transition: "opacity 0.15s, transform 0.1s",
            transform: hovered === color ? "scale(1.15)" : "scale(1)",
            cursor: "default",
          }}
            onMouseEnter={() => setHovered(color)}
            onMouseLeave={() => setHovered(null)}
          />
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 16px" }}>
        {data.map((d, i) => {
          const pct = total ? Math.round((d.value / total) * 100) : 0;
          return (
            <div key={i}
              style={{ display: "flex", alignItems: "center", gap: 6, cursor: "default" }}
              onMouseEnter={() => setHovered(d.fill)}
              onMouseLeave={() => setHovered(null)}
            >
              <div style={{ width: 10, height: 10, borderRadius: 2, background: d.fill, flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: hovered === d.fill ? C.text : C.muted, fontWeight: hovered === d.fill ? 700 : 400, transition: "all 0.15s" }}>
                {d.name} <span style={{ color: d.fill, fontWeight: 700 }}>{d.value}</span>
                <span style={{ color: C.muted, fontWeight: 400 }}> ({pct}%)</span>
              </span>
            </div>
          );
        })}
      </div>
      <div style={{ fontSize: 10, color: C.muted, marginTop: 8, fontStyle: "italic" }}>
        Each square ≈ 1% of {total} total case{total !== 1 ? "s" : ""}
      </div>
    </div>
  );
}

