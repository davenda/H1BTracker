"use client";

import { useTheme } from "@/context/theme";

export function Footer() {
  const { palette } = useTheme();
  return (
    <footer
      style={{ borderTop: `1px solid ${palette.border}`, color: palette.muted }}
      className="mt-16 py-6 text-center text-xs"
    >
      H‑1B Tracker — Community-sourced data for informational purposes only.
      Not legal advice.
    </footer>
  );
}

