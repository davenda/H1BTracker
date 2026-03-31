"use client";

import { useTheme } from "@/context/theme";
import { useBreak } from "@/context/theme";
import { NavUserPill } from "@/components/ui/AuthComponents";

interface NavbarProps {
  tab: string;
  setTab: (t: string) => void;
  hasMyCase: boolean;
  totalCases: number;
}

const TABS = [
  { id: "community", label: "Community", icon: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>
  )},
  { id: "insights",  label: "Insights",  icon: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
  )},
  { id: "my-case",   label: "My Case",   icon: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 7H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
  )},
  { id: "add-case",  label: "Add Case",  icon: (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
  )},
];

export function Navbar({ tab, setTab, hasMyCase, totalCases }: NavbarProps) {
  const { palette: C, isDark, toggle } = useTheme();
  const { isMobile } = useBreak();

  const visibleTabs = TABS.filter((t) => t.id !== (hasMyCase ? "add-case" : "my-case"));

  return (
    <>
      {/* Top bar */}
      <div
        style={{
          background: C.card,
          borderBottom: `1px solid ${C.border}`,
          padding: "0 16px",
          position: "sticky",
          top: 0,
          zIndex: 100,
        }}
      >
        <div
          style={{
            maxWidth: 960,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            height: 56,
            gap: 10,
          }}
        >

          {/* Logo */}
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 10,
                background: "linear-gradient(135deg,#7c4dff,#b47cff)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 4px 14px rgba(124,77,255,0.4)",
                flexShrink: 0,
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V7L12 2z"/><polyline points="9 12 11 14 15 10"/></svg>
            </div>
            <div>
              <div
                style={{
                  fontWeight: 800,
                  fontSize: isMobile ? 13 : 15,
                  color: C.text,
                  lineHeight: 1,
                }}
              >
                H-1B Tracker
              </div>
              {!isMobile && (
                <div
                  style={{
                    fontSize: 10,
                    color: C.muted,
                    letterSpacing: 1,
                  }}
                >
                  FY 2026 · COMMUNITY
                </div>
              )}
            </div>
          </div>

          {/* Spacer */}
          <div style={{ flex: 1 }} />

          {/* Desktop tabs */}
          {!isMobile && (
            <div style={{ display: "flex", gap: 2, alignItems: "center" }}>
              {visibleTabs.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  style={{
                    background:
                      tab === t.id
                        ? "linear-gradient(135deg,rgba(124,77,255,0.2),rgba(180,124,255,0.1))"
                        : "transparent",
                    border: tab === t.id ? `1px solid ${C.purple}55` : "1px solid transparent",
                    color: tab === t.id ? C.purpleLight : C.muted,
                    borderRadius: 12,
                    padding: "7px 14px",
                    fontWeight: tab === t.id ? 700 : 500,
                    fontSize: 13,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  {t.icon} {t.label}
                  {t.id === "community" && totalCases > 0 && (
                    <span
                      style={{
                        marginLeft: 4,
                        background: C.purple,
                        color: "#fff",
                        borderRadius: 999,
                        padding: "1px 7px",
                        fontSize: 10,
                        fontWeight: 800,
                      }}
                    >
                      {totalCases}
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Theme toggle */}
          <button
            onClick={toggle}
            style={{
              background: C.cardAlt,
              border: `1px solid ${C.border}`,
              borderRadius: 10,
              padding: "6px 10px",
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              gap: 5,
              color: C.muted,
              flexShrink: 0,
            }}
          >
            {isDark
              ? <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>
              : <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>
            }
            {!isMobile && (
              <span style={{ fontSize: 11, fontWeight: 600 }}>
                {isDark ? "Light" : "Dark"}
              </span>
            )}
          </button>

          {/* User pill / sign-in button */}
          <NavUserPill />
        </div>
      </div>

      {/* Mobile bottom tab bar */}
      {isMobile && (
        <div
          style={{
            position: "fixed",
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 200,
            background: C.card,
            borderTop: `1px solid ${C.border}`,
            display: "flex",
          }}
        >
          {visibleTabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              style={{
                flex: 1,
                padding: "10px 4px 8px",
                border: "none",
                background: "transparent",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 4,
                color: tab === t.id ? C.purple : C.muted,
              }}
            >
              {t.icon}
              <span
                style={{
                  fontSize: 10,
                  fontWeight: tab === t.id ? 700 : 500,
                  color: tab === t.id ? C.purple : C.muted,
                }}
              >
                {t.label}
                {t.id === "community" && totalCases > 0
                  ? ` (${totalCases})`
                  : ""}
              </span>
            </button>
          ))}
        </div>
      )}
    </>
  );
}
