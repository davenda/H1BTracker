"use client";
import { useState } from "react";
import { useTheme } from "@/context/theme";
import { useBreak } from "@/context/theme";
import type { RankedItem } from "@/types";

export function RankedCards({ data }: { data: RankedItem[] }) {
  const { palette: C } = useTheme();
  const { isMobile } = useBreak();
  const [hovered, setHovered] = useState<number | null>(null);
  const maxTotal = data[0]?.Total || 1;
  const rankColors = [C.purple, C.blue, C.green, C.orange, C.yellow, C.purpleLight, C.muted, C.muted];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div style={{ display: "flex", gap: 14, marginBottom: 6 }}>
        {[["Selected", C.purple], ["Approved", C.green], ["Pending/Other", C.muted]].map(([label, col]) => (
          <div key={label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 8, height: 8, borderRadius: 2, background: col, flexShrink: 0 }} />
            <span style={{ fontSize: 10, color: C.muted }}>{label}</span>
          </div>
        ))}
      </div>
      {data.map((d, i) => {
        const selPct    = d.Total ? Math.round((d.Selected / d.Total) * 100) : 0;
        const appPct    = d.Total ? Math.round((d.Approved / d.Total) * 100) : 0;
        const widthPct  = Math.round((d.Total / maxTotal) * 100);
        const col       = rankColors[i] || C.muted;
        const isHovered = hovered === i;

        return (
          <div key={i}
            onMouseEnter={() => setHovered(i)}
            onMouseLeave={() => setHovered(null)}
            style={{ background: isHovered ? C.cardAlt : "transparent", border: `1px solid ${isHovered ? C.purple + "44" : C.border}`, borderRadius: 12, padding: "12px 14px", transition: "all 0.15s", cursor: "default" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 28, height: 28, borderRadius: 8, flexShrink: 0, background: isHovered ? col + "22" : C.cardAlt, border: `1px solid ${isHovered ? col : C.border}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 800, color: col, transition: "all 0.15s" }}>
                {i + 1}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: isMobile ? 120 : 240 }}>{d.name}</span>
                  <span style={{ fontSize: 12, color: C.muted, flexShrink: 0, marginLeft: 8 }}>{d.Total} case{d.Total !== 1 ? "s" : ""}</span>
                </div>
                <div style={{ height: 7, borderRadius: 99, overflow: "hidden", background: C.border, width: `${widthPct}%`, minWidth: "15%", transition: "width 0.4s ease" }}>
                  <div style={{ display: "flex", height: "100%" }}>
                    <div style={{ width: `${selPct}%`, background: C.purple, transition: "width 0.4s" }} />
                    <div style={{ width: `${appPct}%`, background: C.green, transition: "width 0.4s" }} />
                    <div style={{ flex: 1, background: C.muted, opacity: 0.4 }} />
                  </div>
                </div>
              </div>
              {(!isMobile || isHovered) && (
                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <div style={{ background: C.purple + "18", borderRadius: 6, padding: "2px 8px", fontSize: 10, fontWeight: 700, color: C.purple }}>{selPct}% sel</div>
                  <div style={{ background: C.green  + "18", borderRadius: 6, padding: "2px 8px", fontSize: 10, fontWeight: 700, color: C.green  }}>{appPct}% app</div>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

