"use client";

import { STATUS_META } from "@/context/status-meta";
import { useTheme } from "@/context/theme";

interface PillProps { label: string; }

export function Pill({ label }: PillProps) {
  const { palette: C } = useTheme();
  const s = STATUS_META[label] ?? { color: C.muted, bg: "rgba(123,123,157,0.1)" };
  return (
    <span style={{ display:"inline-flex", alignItems:"center", gap:5, background:s.bg, color:s.color, borderRadius:999, fontSize:10, fontWeight:700, padding:"3px 10px" }}>
      <span style={{ width:6, height:6, borderRadius:"50%", background:s.color, flexShrink:0 }} />
      {label}
    </span>
  );
}
