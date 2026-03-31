"use client";
import { useTheme } from "@/context/theme";
import { useBreak } from "@/context/theme";
import type { WageLevelInsight } from "@/types";

export function WageLevelRings({ data }: { data: WageLevelInsight[] }) {
  const { palette: C } = useTheme();
  const { isMobile } = useBreak();
  const colors = [C.purple, C.purpleLight, C.blue, C.green];

  return (
    <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2,1fr)" : "repeat(4,1fr)", gap: 12 }}>
      {data.map((d, i) => {
        const col   = colors[i % colors.length];
        const total = d.Cases || 1;
        const selPct = Math.round((d.Selected / total) * 100) || 0;
        const appPct = Math.round((d.Approved / total) * 100) || 0;
        const R = 38, stroke = 7, norm = 2 * Math.PI * R;
        const selDash = (selPct / 100) * norm;
        const appDash = (appPct / 100) * norm;

        return (
          <div key={i} style={{ background: C.cardAlt, borderRadius: 16, padding: "18px 14px", border: `1px solid ${C.border}`, display: "flex", flexDirection: "column", alignItems: "center", gap: 10 }}>
            <div style={{ position: "relative", width: 90, height: 90 }}>
              <svg width={90} height={90} viewBox="0 0 90 90">
                <circle cx={45} cy={45} r={R} fill="none" stroke={C.border} strokeWidth={stroke} />
                <circle cx={45} cy={45} r={R} fill="none" stroke={C.green} strokeWidth={stroke}
                  strokeDasharray={`${appDash} ${norm}`} strokeDashoffset={norm * 0.25}
                  strokeLinecap="round" opacity={0.7} style={{ transition: "stroke-dasharray 0.6s ease" }} />
                <circle cx={45} cy={45} r={R} fill="none" stroke={col} strokeWidth={stroke}
                  strokeDasharray={`${selDash} ${norm}`} strokeDashoffset={norm * 0.25}
                  strokeLinecap="round" style={{ transition: "stroke-dasharray 0.6s ease" }} />
                <text x={45} y={41} textAnchor="middle" fill={col} fontSize={18} fontWeight={800} fontFamily="Inter,sans-serif">{d.Cases}</text>
                <text x={45} y={56} textAnchor="middle" fill={C.muted} fontSize={9} fontFamily="Inter,sans-serif">cases</text>
              </svg>
            </div>
            <div style={{ fontSize: 13, fontWeight: 800, color: C.text, textAlign: "center" }}>
              {d.level}
            </div>
            <div style={{ width: "100%", display: "flex", flexDirection: "column", gap: 5 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontSize: 10, color: C.muted }}>Selected</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: col }}>{d.Selected} <span style={{ color: C.muted, fontWeight: 400 }}>({selPct}%)</span></span>
              </div>
              <div style={{ height: 4, background: C.border, borderRadius: 99, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${selPct}%`, background: col, borderRadius: 99, transition: "width 0.5s" }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 2 }}>
                <span style={{ fontSize: 10, color: C.muted }}>Approved</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: C.green }}>{d.Approved} <span style={{ color: C.muted, fontWeight: 400 }}>({appPct}%)</span></span>
              </div>
              <div style={{ height: 4, background: C.border, borderRadius: 99, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${appPct}%`, background: C.green, borderRadius: 99, opacity: 0.8, transition: "width 0.5s" }} />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

