"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useTheme } from "@/context/theme";
import { useBreak } from "@/context/theme";
import { useSession } from "@/context/session";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { InsightsSection } from "@/components/ui/InsightsSection";
import { CasesSection } from "@/components/ui/CasesSection";
import { MyCaseView } from "@/components/ui/MyCaseView";
import { AddCaseForm } from "@/components/ui/AddCaseForm";
import { LoginGate } from "@/components/ui/AuthComponents";
import type { H1BCase, CaseFormState } from "@/types";

const PULL_THRESHOLD = 80; // px to trigger refresh

export default function Home() {
  const { palette: C } = useTheme();
  const { isMobile } = useBreak();
  const { data: session, status } = useSession();

  const [tab, setTab] = useState("community");
  const [cases, setCases] = useState<H1BCase[]>([]);
  const [myCase, setMyCase] = useState<H1BCase | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [returning, setReturning] = useState(false);

  // ── Pull-to-refresh state ──────────────────────────────────────────────
  const [pullY, setPullY] = useState(0);           // how far pulled (px)
  const [refreshing, setRefreshing] = useState(false);
  const touchStartY = useRef(0);
  const isPulling = useRef(false);

  // ── Load cases; extracted so it can be called on refresh ──────────────
  const loadCases = useCallback((currentSession: typeof session, showSpinner = true) => {
    if (showSpinner) setLoading(true);
    setError(null);
    return fetch("/api/cases")
      .then((r) => r.json())
      .then((j) => {
        const all: H1BCase[] = j.data ?? [];
        setCases(all);
        if (currentSession?.user?.email) {
          const mine = all.find((c) => c.email === currentSession.user!.email);
          if (mine) {
            setMyCase(mine);
            setReturning(true);
            setTimeout(() => setReturning(false), 3500);
          }
        }
      })
      .catch(() => setError("Failed to load cases."))
      .finally(() => { if (showSpinner) setLoading(false); });
  }, []);

  useEffect(() => {
    loadCases(session);
    const interval = setInterval(() => loadCases(session, false), 3_000);
    return () => clearInterval(interval);
  }, [session, loadCases]);

  // ── Touch handlers ─────────────────────────────────────────────────────
  const onTouchStart = useCallback((e: React.TouchEvent) => {
    // Only trigger when already scrolled to the very top
    if (window.scrollY === 0) {
      touchStartY.current = e.touches[0].clientY;
      isPulling.current = true;
    }
  }, []);

  const onTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isPulling.current || refreshing) return;
    const dy = e.touches[0].clientY - touchStartY.current;
    if (dy > 0) {
      // Dampen: feel like resistance
      setPullY(Math.min(dy * 0.45, PULL_THRESHOLD + 20));
    }
  }, [refreshing]);

  const onTouchEnd = useCallback(() => {
    if (!isPulling.current) return;
    isPulling.current = false;
    if (pullY >= PULL_THRESHOLD * 0.45) {
      setRefreshing(true);
      setPullY(50); // hold indicator in place
      loadCases(session).finally(() => {
        setRefreshing(false);
        setPullY(0);
      });
    } else {
      setPullY(0);
    }
  }, [pullY, loadCases, session]);


  // ── Mutations ──────────────────────────────────────────────────────────
  const createCase = useCallback(
    async (payload: CaseFormState & { userId: string }) => {
      const res = await fetch("/api/cases", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const j = await res.json();
        throw new Error(j.error ?? "Failed to create case");
      }
      const j = await res.json();
      const newCase: H1BCase = j.data;
      setCases((prev) => [newCase, ...prev]);
      setMyCase(newCase);
      setTab("community");
    },
    []
  );

  const updateCase = useCallback(
    async (id: string, data: Partial<CaseFormState>) => {
      const res = await fetch(`/api/cases/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const j = await res.json();
        throw new Error(j.error ?? "Failed to update case");
      }
      const j = await res.json();
      const updated: H1BCase = j.data;
      setCases((prev) => prev.map((c) => (c.id === id ? updated : c)));
      if (myCase?.id === id) setMyCase(updated);
      return updated;
    },
    [myCase]
  );

  const deleteCase = useCallback(async () => {
    if (!myCase) return;
    const res = await fetch(`/api/cases/${myCase.id}`, { method: "DELETE" });
    if (!res.ok) return;
    setCases((prev) => prev.filter((c) => c.id !== myCase.id));
    setMyCase(null);
    setTab("community");
  }, [myCase]);

  const activeTab = tab === "my-case" && !myCase ? "community" : tab;

  return (
    <div
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
      style={{
        minHeight: "100vh",
        background: C.bg,
        color: C.text,
        fontFamily: "'Inter', -apple-system, sans-serif",
        // Shift content down while pulling
        transform: pullY > 0 ? `translateY(${pullY}px)` : undefined,
        transition: isPulling.current ? "none" : "transform 0.3s ease",
      }}
    >
      {/* Pull-to-refresh indicator */}
      {pullY > 0 && (
        <div style={{
          position: "fixed",
          top: 12,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 9999,
          display: "flex",
          alignItems: "center",
          gap: 8,
          background: C.card,
          border: `1px solid ${C.border}`,
          borderRadius: 999,
          padding: "6px 16px 6px 10px",
          fontSize: 12,
          fontWeight: 600,
          color: C.purpleLight,
          boxShadow: "0 4px 20px rgba(0,0,0,0.35)",
          opacity: Math.min(pullY / (PULL_THRESHOLD * 0.45), 1),
        }}>
          <svg
            width="16" height="16" viewBox="0 0 24 24"
            fill="none" stroke="currentColor" strokeWidth="2.5"
            strokeLinecap="round" strokeLinejoin="round"
            style={{
              animation: refreshing ? "spin 0.8s linear infinite" : "none",
              transform: refreshing ? undefined : `rotate(${Math.min(pullY / PULL_THRESHOLD, 1) * 360}deg)`,
            }}
          >
            <polyline points="23 4 23 10 17 10"/>
            <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/>
          </svg>
          {refreshing ? "Refreshing…" : pullY >= PULL_THRESHOLD * 0.45 ? "Release to refresh" : "Pull to refresh"}
        </div>
      )}
      {/* Welcome-back toast */}
      {returning && (
        <div
          style={{
            position: "fixed",
            top: 16,
            right: 16,
            zIndex: 9999,
            background: "linear-gradient(135deg,#7c4dff,#b47cff)",
            color: "#fff",
            borderRadius: 14,
            padding: "12px 20px",
            fontSize: 13,
            fontWeight: 700,
            boxShadow: "0 8px 30px rgba(124,77,255,0.45)",
            display: "flex",
            alignItems: "center",
            gap: 10,
            animation: "slideIn 0.35s ease",
          }}
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#fff"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            style={{ flexShrink: 0 }}
          >
            <path d="M18 11V7a2 2 0 0 0-4 0v4" />
            <path d="M14 11V5a2 2 0 0 0-4 0v6" />
            <path d="M10 11V4a2 2 0 0 0-4 0v7" />
            <path d="M6 11v2a6 6 0 0 0 12 0v-3a2 2 0 0 0-4 0" />
          </svg>
          <div>
            <div>Welcome back, {session?.user?.name?.split(" ")[0]}!</div>
            <div
              style={{
                fontWeight: 400,
                fontSize: 11,
                opacity: 0.85,
                marginTop: 2,
              }}
            >
              Your case has been restored.
            </div>
          </div>
        </div>
      )}

      <Navbar
        tab={activeTab}
        setTab={setTab}
        hasMyCase={!!myCase}
        totalCases={cases.length}
      />

      <div
        style={{
          maxWidth: 960,
          margin: "0 auto",
          padding: isMobile ? "16px 12px 80px" : "28px 20px 60px",
        }}
      >
        {activeTab === "community" && (
          <CasesSection
            cases={cases}
            myCase={myCase}
            loading={loading}
            error={error}
            onUpdate={updateCase}
            onGoAdd={() => setTab(myCase ? "my-case" : "add-case")}
            onGoInsights={() => setTab("insights")}
          />
        )}
        {activeTab === "insights" && <InsightsSection />}
        {activeTab === "my-case" && myCase && (
          <MyCaseView
            entry={myCase}
            onUpdate={updateCase}
            onDelete={deleteCase}
          />
        )}
        {activeTab === "add-case" && !myCase && (
          // Show login gate if not authenticated, form if authenticated
          status === "unauthenticated" ? (
            <LoginGate onContinue={() => {}} />
          ) : (
            <AddCaseForm onCreate={createCase} cases={cases} />
          )
        )}
      </div>

      <Footer />
      <style>{`
        @keyframes slideIn { from { opacity:0; transform:translateX(20px); } to { opacity:1; transform:translateX(0); } }
        @keyframes spin { from { transform:rotate(0deg); } to { transform:rotate(360deg); } }
      `}</style>
    </div>
  );
}
