/**
 * src/context/theme.tsx
 * ─────────────────────────────────────────────────────────────
 * Dark / Light palette definitions + React contexts for theme
 * and responsive breakpoints. Mirrors the original file.jsx
 * palettes but typed and exported cleanly.
 * ─────────────────────────────────────────────────────────────
 */

"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";

// ── Palette types ──────────────────────────────────────────────
export type Palette = {
  bg: string;
  card: string;
  cardAlt: string;
  border: string;
  purple: string;
  purpleLight: string;
  purpleGlow: string;
  text: string;
  muted: string;
  green: string;
  red: string;
  yellow: string;
  blue: string;
  orange: string;
};

// ── Palettes ───────────────────────────────────────────────────
export const DARK: Palette = {
  bg: "#13131f",
  card: "#1c1c2e",
  cardAlt: "#22223a",
  border: "#2e2e4a",
  purple: "#7c4dff",
  purpleLight: "#a78bfa",
  purpleGlow: "rgba(124,77,255,0.18)",
  text: "#f0f0ff",
  muted: "#7b7b9d",
  green: "#22d3a5",
  red: "#f87171",
  yellow: "#fbbf24",
  blue: "#60a5fa",
  orange: "#fb923c",
};

export const LIGHT: Palette = {
  bg: "#f0f2fa",
  card: "#ffffff",
  cardAlt: "#f4f5fb",
  border: "#dde1f0",
  purple: "#6c3fff",
  purpleLight: "#5a2ed4",
  purpleGlow: "rgba(108,63,255,0.1)",
  text: "#1a1a2e",
  muted: "#6b7280",
  green: "#0fa37a",
  red: "#dc2626",
  yellow: "#b45309",
  blue: "#2563eb",
  orange: "#c2410c",
};

// ── Theme context ──────────────────────────────────────────────
type ThemeContextValue = {
  palette: Palette;
  isDark: boolean;
  toggle: () => void;
};

export const ThemeCtx = createContext<ThemeContextValue>({
  palette: LIGHT,
  isDark: false,
  toggle: () => {},
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Read localStorage only after mount — never during SSR
  useEffect(() => {
    const stored = localStorage.getItem("h1b_theme");
    if (stored === "dark") setIsDark(true);
    setMounted(true);
  }, []);

  const toggle = () => {
    setIsDark((d) => {
      localStorage.setItem("h1b_theme", d ? "light" : "dark");
      return !d;
    });
  };

  // Until mounted, always serve the LIGHT palette so server & first client paint match exactly
  return (
    <ThemeCtx.Provider value={{ palette: mounted ? (isDark ? DARK : LIGHT) : LIGHT, isDark: mounted ? isDark : false, toggle }}>
      {children}
    </ThemeCtx.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeCtx);
}

// ── Breakpoint context ─────────────────────────────────────────
type BreakContextValue = { isMobile: boolean; isTablet: boolean };
export const BreakCtx = createContext<BreakContextValue>({
  isMobile: false,
  isTablet: false,
});

export function BreakProvider({ children }: { children: ReactNode }) {
  // Always start false — matches the server render, avoids hydration mismatch.
  // After mount we read the real window width and re-render once.
  const [bp, setBp] = useState<BreakContextValue>({ isMobile: false, isTablet: false });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const update = () =>
      setBp({ isMobile: window.innerWidth < 640, isTablet: window.innerWidth < 960 });
    update();
    setMounted(true);
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Until mounted, expose false/false so SSR & first client paint are identical.
  return (
    <BreakCtx.Provider value={mounted ? bp : { isMobile: false, isTablet: false }}>
      {children}
    </BreakCtx.Provider>
  );
}

export function useBreak() {
  return useContext(BreakCtx);
}

