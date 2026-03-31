"use client";
import { useTheme } from "@/context/theme";

interface FunnelStage { name: string; value: number; fill: string; }

export function PipelineFunnel({ data }: { data: FunnelStage[] }) {
  const { palette: C } = useTheme();
  if (!data || data.length === 0) return null;

  const W = 700, chartH = 200, labelH = 64, H = chartH + labelH;
  const maxVal = data[0].value;
  const colW   = W / data.length;
  const minHPct = 0.06;

  const gradStops = [
    ["#7c4dff","#9c6fff"], ["#6655dd","#7c7fff"],
    ["#5577cc","#6699ee"], ["#22aaee","#55ddff"],
  ];

  const convRate = data.length > 1
    ? Math.round((data[data.length - 1].value / data[0].value) * 100)
    : 100;

  return (
    <div style={{ position: "relative" }}>
      <div style={{ overflowX: "auto", WebkitOverflowScrolling: "touch" } as React.CSSProperties}>
        <div style={{ minWidth: 420, position: "relative" }}>
      <div style={{
        position: "absolute", top: 0, right: 0,
        background: C.cardAlt, border: `1px solid ${C.border}`,
        borderRadius: 14, padding: "12px 18px",
        display: "flex", alignItems: "center", gap: 10,
        boxShadow: "0 4px 20px rgba(0,0,0,0.3)",
      }}>
        <span style={{ fontSize: 28, fontWeight: 800, color: C.purpleLight, lineHeight: 1 }}>
          {convRate}<span style={{ fontSize: 16 }}>%</span>
        </span>
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: C.text }}>Conversion rate</div>
          <div style={{ fontSize: 11, color: C.muted, fontStyle: "italic" }}>registered → approved</div>
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", height: "auto", display: "block" }}>
        <defs>
          {data.map((_, i) => {
            const [c0, c1] = gradStops[i % gradStops.length];
            return (
              <linearGradient key={i} id={`wg${i}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor={c0} stopOpacity="1" />
                <stop offset="100%" stopColor={c1} stopOpacity="0.75" />
              </linearGradient>
            );
          })}
        </defs>

        {data.map((d, i) => {
          const pct      = minHPct + (1 - minHPct) * (d.value / maxVal);
          const barH     = chartH * pct;
          const x0       = i * colW;
          const x1       = x0 + colW - 2;
          const topY     = chartH - barH;
          const nextD    = data[i + 1];
          const nextPct  = nextD ? minHPct + (1 - minHPct) * (nextD.value / maxVal) : pct * 0.5;
          const nextTopY = chartH - chartH * nextPct;
          const curveX   = x1;
          const cp1x     = x1 - colW * 0.15;
          const cp2x     = x1 - colW * 0.05;
          const wavePath = i < data.length - 1
            ? `M ${x0} ${topY} L ${curveX - colW * 0.55} ${topY} C ${cp1x} ${topY} ${cp2x} ${nextTopY} ${curveX} ${nextTopY} L ${x1} ${chartH} L ${x0} ${chartH} Z`
            : `M ${x0} ${topY} L ${x1} ${topY} L ${x1} ${chartH} L ${x0} ${chartH} Z`;
          const dropPct = i > 0 ? Math.round((1 - d.value / data[i - 1].value) * 100) : null;
          const [c0] = gradStops[i % gradStops.length];
          const midX = x0 + colW / 2 - 2;

          return (
            <g key={i}>
              <path d={wavePath} fill={`url(#wg${i})`} />
              {i > 0 && <line x1={x0} y1={0} x2={x0} y2={chartH} stroke={C.bg} strokeWidth={2} />}
              {dropPct !== null && dropPct > 0 && (
                <text x={x0 + 8} y={topY - 8} fill="#f87171" fontSize={10} fontWeight={700} fontFamily="Inter, sans-serif">▼ {dropPct}%</text>
              )}
              <text x={midX} y={chartH + 26} textAnchor="middle" fill={c0} fontSize={22} fontWeight={800} fontFamily="Inter, sans-serif">{d.value}</text>
              <text x={midX} y={chartH + 44} textAnchor="middle" fill={C.text} fontSize={12} fontWeight={700} fontFamily="Inter, sans-serif">{d.name}</text>
              <text x={midX} y={chartH + 59} textAnchor="middle" fill={C.muted} fontSize={10} fontFamily="Inter, sans-serif">{Math.round((d.value / maxVal) * 100)}% of total</text>
            </g>
          );
        })}
      </svg>
        </div>
      </div>
    </div>
  );
}

