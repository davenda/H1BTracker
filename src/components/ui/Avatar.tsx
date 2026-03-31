"use client";
import { useTheme } from "@/context/theme";

const AV_COLORS = ["#7c4dff","#0ea5e9","#f59e0b","#22d3a5","#f87171","#8b5cf6","#ec4899"];

export function Avatar({ seed, size = 40 }: { seed?: string; size?: number }) {
  const { palette: C } = useTheme();
  const i = seed ? seed.charCodeAt(0) % AV_COLORS.length : 0;
  const c0 = AV_COLORS[i];
  const c1 = AV_COLORS[(i + 2) % AV_COLORS.length];
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%",
      background: `linear-gradient(135deg,${c0},${c1})`,
      color: "#fff", fontWeight: 800, fontSize: size * 0.38,
      display: "flex", alignItems: "center", justifyContent: "center",
      flexShrink: 0, boxShadow: `0 0 12px ${c0}55`,
    }}>
      {seed ? seed[0].toUpperCase() : "?"}
    </div>
  );
}

