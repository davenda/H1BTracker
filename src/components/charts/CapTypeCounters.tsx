"use client";
import React from "react";
import { useTheme } from "@/context/theme";
import { useBreak } from "@/context/theme";
import { useCountUp } from "@/hooks/useCountUp";
import type { CapTypeInsight } from "@/types";

function ArcCounter({ label, total, selected, approved, color, icon }: {
  label: string; total: number; selected: number; approved: number; color: string; icon: React.ReactNode;
}) {
  const { palette: C } = useTheme();
  const { isMobile } = useBreak();
  const dispTotal    = useCountUp(total);
  const dispSelected = useCountUp(selected);
  const dispApproved = useCountUp(approved);
  const selPct = total ? Math.round((selected / total) * 100) : 0;
  const appPct = total ? Math.round((approved / total) * 100) : 0;

  const cx = 80, cy = 80;
  function describeArc(r: number, pct: number) {
    const start = -Math.PI / 2;
    const end   = start + 2 * Math.PI * Math.min(pct, 0.9999);
    const x1 = cx + r * Math.cos(start), y1 = cy + r * Math.sin(start);
    const x2 = cx + r * Math.cos(end),   y2 = cy + r * Math.sin(end);
    const large = pct > 0.5 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
  }

  const glowId = `glow_${label.replace(/\s/g, "")}`;

  return (
    <div style={{ background: C.cardAlt, borderRadius: 20, padding: "24px 20px", border: `1px solid ${C.border}`, flex: 1 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <div style={{ width: 36, height: 36, borderRadius: 10, background: `${color}22`, border: `1px solid ${color}44`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>{icon}</div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 800, color: C.text }}>{label}</div>
          <div style={{ fontSize: 11, color: C.muted }}>Cap category</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", alignItems: "center", gap: 24 }}>
        <div style={{ position: "relative", flexShrink: 0 }}>
          <svg width={160} height={160} viewBox="0 0 160 160">
            <defs>
              <filter id={glowId} x="-30%" y="-30%" width="160%" height="160%">
                <feGaussianBlur stdDeviation="3" result="blur" />
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>
            <circle cx={cx} cy={cy} r={66} fill="none" stroke={C.border} strokeWidth={10} />
            <path d={describeArc(66, selPct / 100)} fill="none" stroke={color} strokeWidth={10} strokeLinecap="round" filter={`url(#${glowId})`} />
            <circle cx={cx} cy={cy} r={50} fill="none" stroke={C.border} strokeWidth={10} />
            <path d={describeArc(50, appPct / 100)} fill="none" stroke={C.green} strokeWidth={10} strokeLinecap="round" />
            <circle cx={cx} cy={cy} r={34} fill="none" stroke={C.border} strokeWidth={10} />
            {total > 0 && <circle cx={cx} cy={cy} r={34} fill="none" stroke={C.blue} strokeWidth={10} strokeOpacity={0.35} />}
            <text x={cx} y={cy - 4} textAnchor="middle" dominantBaseline="middle" fill={color} fontSize={24} fontWeight={900} fontFamily="Inter,sans-serif">{dispTotal}</text>
            <text x={cx} y={cy + 16} textAnchor="middle" dominantBaseline="middle" fill={C.muted} fontSize={10} fontFamily="Inter,sans-serif">total</text>
          </svg>
        </div>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 14 }}>
          {[
            { label: "Total Cases",      val: dispTotal,    pct: 100,    col: C.blue },
            { label: "Lottery Selected", val: dispSelected, pct: selPct, col: color },
            { label: "Approved",         val: dispApproved, pct: appPct, col: C.green },
          ].map(s => (
            <div key={s.label}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: s.col }} />
                  <span style={{ fontSize: 11, color: C.muted }}>{s.label}</span>
                </div>
                <span style={{ fontSize: 13, fontWeight: 800, color: s.col }}>{s.val} <span style={{ fontSize: 10, color: C.muted, fontWeight: 400 }}>({s.pct}%)</span></span>
              </div>
              <div style={{ height: 5, background: C.border, borderRadius: 99, overflow: "hidden" }}>
                <div style={{ height: "100%", width: `${s.pct}%`, background: s.col, borderRadius: 99, opacity: 0.85, transition: "width 1s ease" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function CapTypeCounters({ data }: { data: CapTypeInsight[] }) {
  const { palette: C } = useTheme();
  const { isMobile } = useBreak();
  const capColors: Record<string, string> = { "Regular Cap": C.purple, "Master's Cap": C.purpleLight };
  const capIcons: Record<string, React.ReactNode> = {
    "Regular Cap":  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>,
    "Master's Cap": <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>,
  };
  return (
    <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: 16 }}>
      {data.map(d => (
        <ArcCounter key={d.name} label={d.name} total={d.Total} selected={d.Selected} approved={d.Approved}
          color={capColors[d.name] ?? C.purple} icon={capIcons[d.name] ?? <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>} />
      ))}
    </div>
  );
}

