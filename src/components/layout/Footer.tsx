"use client";

import { useTheme } from "@/context/theme";
import Link from "next/link";

export function Footer() {
  const { palette } = useTheme();
  return (
    <footer
      style={{ borderTop: `1px solid ${palette.border}`, color: palette.muted }}
      className="mt-16 py-6 text-center text-xs"
    >
      <p>
        H‑1B Tracker — Community-sourced data for informational purposes only.
        Not legal advice.
      </p>
      <p style={{ marginTop: 8, display: "flex", justifyContent: "center", gap: 16 }}>
        <Link href="/privacy" style={{ color: palette.muted, textDecoration: "underline" }}>
          Privacy Policy
        </Link>
        <Link href="/terms" style={{ color: palette.muted, textDecoration: "underline" }}>
          Terms of Service
        </Link>
      </p>
    </footer>
  );
}

