"use client";
import { useState } from "react";
import { useTheme } from "@/context/theme";

interface WaffleItem { name: string; value: number; fill: string; }
interface WaffleChartProps { data: WaffleItem[]; total: number; }

export function WaffleChart({ data, total }: WaffleChartProps) {
  const { palette: C } = useTheme();
  const COLS = 10, ROWS = 10, CELLS = COLS * ROWS;
  const [hovered, setHovered] = useState<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const active = selected ?? hovered;

  const toggle = (fill: string) => setSelected(prev => prev === fill ? null : fill);

  const cells: string[] = [];
  let filled = 0;
  data.forEach(d => {
    const count = Math.round((d.value / Math.max(total, 1)) * CELLS);
    for (let i = 0; i < count && filled < CELLS; i++, filled++) cells.push(d.fill);
  });
  while (cells.length < CELLS) cells.push(C.border);

  return (
    <div>
      <div style={{ display: "grid", gridTemplateColumns: `repeat(${COLS}, 1fr)`, gap: 4, marginBottom: 16 }}>
        {cells.map((color, i) => (
          <div key={i} style={{
            aspectRatio: "1", borderRadius: 3, background: color,
            opacity: active !== null && active !== color ? 0.25 : 1,
            filter: active === color ? "brightness(1.2)" : "none",
            transition: "opacity 0.15s, filter 0.15s",
            cursor: "pointer",
          }}
            onClick={() => toggle(color)}
            onPointerEnter={(e) => { if (e.pointerType === "mouse" && !selected) setHovered(color); }}
            onPointerLeave={(e) => { if (e.pointerType === "mouse") setHovered(null); }}
          />
        ))}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "8px 16px" }}>
        {data.map((d, i) => {
          const pct = total ? Math.round((d.value / total) * 100) : 0;
          return (
            <div key={i}
              style={{ display: "flex", alignItems: "center", gap: 6, cursor: "pointer" }}
              onClick={() => toggle(d.fill)}
              onPointerEnter={(e) => { if (e.pointerType === "mouse" && !selected) setHovered(d.fill); }}
              onPointerLeave={(e) => { if (e.pointerType === "mouse") setHovered(null); }}
            >
              <div style={{ width: 10, height: 10, borderRadius: 2, background: d.fill, flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: active === d.fill ? C.text : C.muted, fontWeight: active === d.fill ? 700 : 400, transition: "all 0.15s" }}>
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

