"use client";

import { useState, useEffect } from "react";
import { useTheme } from "@/context/theme";
import { useBreak } from "@/context/theme";
import { useCountUp } from "@/hooks/useCountUp";
import { WaffleChart } from "@/components/charts/WaffleChart";
import { CapTypeCounters } from "@/components/charts/CapTypeCounters";
import { WageLevelRings } from "@/components/charts/WageLevelRings";
import { PipelineFunnel } from "@/components/charts/PipelineFunnel";
import { RankedCards } from "@/components/charts/RankedCards";
import type { CapTypeInsight, WageLevelInsight, RankedItem } from "@/types";

interface InsightsData {
  total: number;
  inProcessingCount: number;
  byCapType: CapTypeInsight[];
  byWageLevel: WageLevelInsight[];
  byLottery: { name: string; value: number }[];
  byFinalStatus: { name: string; value: number }[];
  topEmployers: RankedItem[];
  topConsultants: RankedItem[];
}

const T = ({ children }: { children: React.ReactNode }) => {
  const { palette: C } = useTheme();
  return <div style={{ fontSize: 11, fontWeight: 700, color: C.purpleLight, letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 18 }}>{children}</div>;
};

function SectionCard({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  const { palette: C } = useTheme();
  return (
    <div style={{ background: C.card, borderRadius: 20, border: `1px solid ${C.border}`, boxShadow: `0 2px 12px rgba(0,0,0,0.3)`, padding: "22px 24px", ...style }}>
      {children}
    </div>
  );
}

export function InsightsSection() {
  const { palette: C } = useTheme();
  const { isMobile } = useBreak();
  const [data,    setData]    = useState<InsightsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/insights")
      .then(r => r.json())
      .then(j => setData(j.data))
      .catch(() => setError("Failed to load insights."))
      .finally(() => setLoading(false));
  }, []);

  const total             = data?.total ?? 0;
  const inProcessingCount = data?.inProcessingCount ?? 0;
  const selectedCount     = data?.byLottery.find(d => d.name === "Selected")?.value ?? 0;
  const notSelCount       = data?.byLottery.find(d => d.name === "Not Selected")?.value ?? 0;
  const approvedCount     = data?.byFinalStatus.find(d => d.name === "Approved")?.value ?? 0;

  const animTotal    = useCountUp(total);
  const animSelected = useCountUp(selectedCount);
  const animNotSel   = useCountUp(notSelCount);
  const animApproved = useCountUp(approvedCount);

  if (loading) return <div style={{ color: C.muted, textAlign: "center", padding: "60px 24px", fontSize: 13 }} className="animate-pulse">Loading insights…</div>;
  if (error || !data) return <div style={{ color: C.red, textAlign: "center", padding: "60px 24px", fontSize: 13 }}>{error ?? "No data."}</div>;


  const lotteryData = [
    { name: "Selected",     value: selectedCount, fill: C.green },
    { name: "Not Selected", value: notSelCount,   fill: C.red },
    { name: "Pending",      value: data.byLottery.find(d => d.name === "Pending")?.value ?? 0, fill: C.yellow },
  ].filter(d => d.value > 0);

  const finalData = [
    { name: "Approved",     value: approvedCount, fill: C.green },
    { name: "Denied",       value: data.byFinalStatus.find(d => d.name === "Denied")?.value ?? 0,       fill: C.red },
    { name: "Pending",      value: data.byFinalStatus.find(d => d.name === "Pending")?.value ?? 0,      fill: C.yellow },
    { name: "Not Started",  value: data.byFinalStatus.find(d => d.name === "Not Started")?.value ?? 0,  fill: C.muted },
    { name: "Withdrawn",    value: data.byFinalStatus.find(d => d.name === "Withdrawn")?.value ?? 0,    fill: C.border },
  ].filter(d => d.value > 0);

  const funnelData = [
    { name: "Registered",       value: total,             fill: C.purple },
    { name: "Lottery Selected", value: selectedCount,     fill: C.purpleLight },
    { name: "In Processing",    value: inProcessingCount, fill: C.blue },
    { name: "Approved",         value: approvedCount,     fill: C.green },
  ].filter(d => d.value > 0);

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: C.text }}>Community Insights</div>
        <div style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>{total} case{total !== 1 ? "s" : ""} in the community</div>
      </div>

      {/* KPI row */}
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4,1fr)", gap: 10, marginBottom: 20 }}>
        {[
          { label: "Total Cases",  val: animTotal,    icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>, color: undefined },
          { label: "Selected",     val: animSelected, icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>, color: C.green },
          { label: "Not Selected", val: animNotSel,   icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>, color: C.red },
          { label: "Approved",     val: animApproved, icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>, color: C.blue },
        ].map(s => (
          <div key={s.label} style={{ background: C.card, borderRadius: 18, padding: "18px 20px", border: `1px solid ${C.border}`, boxShadow: "0 2px 12px rgba(0,0,0,0.3)" }}>
            <div style={{ fontSize: 11, color: C.muted, marginBottom: 8, letterSpacing: 0.5, display: "flex", alignItems: "center", gap: 5 }}>{s.icon} {s.label}</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: s.color ?? C.text, lineHeight: 1 }}>{s.val}</div>
          </div>
        ))}
      </div>

      {/* Waffle charts */}
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <SectionCard><T>Lottery Result</T><WaffleChart data={lotteryData} total={total} /></SectionCard>
        <SectionCard><T>Final Decision</T><WaffleChart data={finalData}   total={total} /></SectionCard>
      </div>

      {/* Cap type arcs */}
      <SectionCard style={{ marginBottom: 16 }}>
        <T>By Cap Type</T>
        <CapTypeCounters data={data.byCapType} />
      </SectionCard>

      {/* Wage level rings */}
      <SectionCard style={{ marginBottom: 16 }}>
        <T>By Wage Level</T>
        <WageLevelRings data={data.byWageLevel} />
      </SectionCard>

      {/* Pipeline funnel */}
      <SectionCard style={{ marginBottom: 16, paddingBottom: 28 }}>
        <T>Petition Pipeline</T>
        <PipelineFunnel data={funnelData} />
      </SectionCard>

      {/* Top employers */}
      {data.topEmployers.length > 0 && (
        <SectionCard style={{ marginBottom: 16 }}>
          <T>Top Employers</T>
          <RankedCards data={data.topEmployers} />
        </SectionCard>
      )}

      {/* Top consultants */}
      {data.topConsultants.length > 0 && (
        <SectionCard>
          <T>Law Firm / Consultant</T>
          <RankedCards data={data.topConsultants} />
        </SectionCard>
      )}
    </div>
  );
}

