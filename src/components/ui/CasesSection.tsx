"use client";

import { useState, useRef, useEffect } from "react";
import { useTheme } from "@/context/theme";
import { useBreak } from "@/context/theme";
import { Avatar } from "@/components/ui/Avatar";
import { Pill } from "@/components/ui/StatusPill";
import type { H1BCase, CaseFormState } from "@/types";
import { LOTTERY_STATUSES, PROCESSING_STATUSES, FINAL_STATUSES, CAP_TYPES, WAGE_LEVELS } from "@/types";

// ── ChipBtn — module-level so React never unmounts/remounts it ─────────────
function ChipBtn({ active, onClick, children, accent }: {
  active: boolean; onClick: () => void; children: React.ReactNode; accent?: string;
}) {
  const { palette: C } = useTheme();
  const a = accent ?? C.purple;
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? `${a}22` : "transparent",
        color: active ? (accent ? "#60d4f8" : C.purpleLight) : C.muted,
        border: `1px solid ${active ? a : C.border}`,
        borderRadius: 9, padding: "6px 14px", fontSize: 12,
        fontWeight: 600, cursor: "pointer", flexShrink: 0,
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </button>
  );
}

// ── QuickUpdate dropdown ───────────────────────────────────────────────────
function QuickUpdate({ label, options, onSelect, current, isOpen, onToggle }: {
  label: string; options: readonly string[]; onSelect: (v: string) => void; current: string;
  isOpen: boolean; onToggle: () => void;
}) {
  const { palette: C } = useTheme();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onToggle();
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [isOpen, onToggle]);

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <button onClick={onToggle} style={{ background: C.card, border: `1px solid ${C.purple}66`, color: C.purpleLight, borderRadius: 10, padding: "6px 14px", fontSize: 12, cursor: "pointer", fontWeight: 700 }}>
        Update {label} ▾
      </button>
      {isOpen && (
        <div style={{ position: "absolute", top: "calc(100% + 6px)", left: 0, background: C.card, border: `1px solid ${C.border}`, borderRadius: 14, boxShadow: "0 12px 40px rgba(0,0,0,0.5)", zIndex: 50, minWidth: 170, overflow: "hidden" }}>
          {options.map(o => (
            <button key={o} onClick={() => { onSelect(o); onToggle(); }} style={{ display: "block", width: "100%", textAlign: "left", padding: "10px 16px", border: "none", cursor: "pointer", background: current === o ? C.cardAlt : "transparent", fontWeight: current === o ? 700 : 400, fontSize: 13, color: current === o ? C.text : C.muted }}>
              {o}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Individual Case Card ───────────────────────────────────────────────────
function CaseCard({ entry, isMe, onUpdate }: {
  entry: H1BCase;
  isMe: boolean;
  onUpdate: (id: string, data: Partial<CaseFormState>) => Promise<unknown>;
}) {
  const { palette: C } = useTheme();
  const { isMobile } = useBreak();
  const [expanded, setExpanded] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);

  return (
    <div style={{ background: C.card, borderRadius: 20, border: `1px solid ${isMe ? C.purple : C.border}`, boxShadow: isMe ? `0 0 20px ${C.purpleGlow}` : "0 2px 10px rgba(0,0,0,0.25)", position: "relative" }}>
      <div style={{ padding: isMobile ? "12px 14px" : "16px 20px", cursor: "pointer", display: "flex", alignItems: "center", gap: 12 }} onClick={() => setExpanded(!expanded)}>
        {!isMobile && <Avatar seed={entry.employer} />}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <span style={{ fontWeight: 700, fontSize: isMobile ? 13 : 14, color: C.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: isMobile ? 140 : 200 }}>{entry.employer}</span>
            {isMe && <span style={{ fontSize: 10, background: "linear-gradient(135deg,#7c4dff,#b47cff)", color: "#fff", borderRadius: 999, padding: "2px 8px", fontWeight: 800, flexShrink: 0 }}>YOU</span>}
            {!isMobile && entry.consultant && <span style={{ fontSize: 12, color: C.muted }}>· {entry.consultant}</span>}
          </div>
          <div style={{ display: "flex", gap: 5, marginTop: 6, flexWrap: "wrap" }}>
            <span style={{ fontSize: 10, background: C.cardAlt, color: C.muted, borderRadius: 8, padding: "2px 7px", fontWeight: 600, border: `1px solid ${C.border}` }}>{entry.wageLevel}</span>
            <span style={{ fontSize: 10, background: C.cardAlt, color: C.muted, borderRadius: 8, padding: "2px 7px", fontWeight: 600, border: `1px solid ${C.border}` }}>{entry.capType}</span>
            <Pill label={entry.lotteryStatus} />
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
          {!isMobile && <Pill label={entry.finalStatus} />}
          <span style={{ color: C.muted, fontSize: 12 }}>{expanded ? "▲" : "▼"}</span>
        </div>
      </div>

      {expanded && (
        <div style={{ borderTop: `1px solid ${C.border}`, padding: "16px 20px", background: C.cardAlt }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px 24px", marginBottom: 14 }}>
            {([["Lottery", entry.lotteryStatus], ["Processing", entry.processingStatus], ["Final", entry.finalStatus], ["Wage", entry.wageLevel], ["Cap", entry.capType]] as [string, string][]).map(([l, v]) => (
              <div key={l}>
                <div style={{ fontSize: 10, color: C.muted, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 5, fontWeight: 600 }}>{l}</div>
                <div style={{ fontSize: 13, color: C.text }}>{["Lottery","Processing","Final"].includes(l) ? <Pill label={v} /> : v}</div>
              </div>
            ))}
            {entry.selectionDate && (
              <div>
                <div style={{ fontSize: 10, color: C.muted, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 5, fontWeight: 600 }}>Selected On</div>
                <div style={{ fontSize: 13, color: C.green }}>{new Date(entry.selectionDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} at {new Date(entry.selectionDate).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</div>
              </div>
            )}
          </div>
          {entry.notes && (
            <div style={{ fontSize: 13, color: C.muted, background: C.card, borderRadius: 10, padding: "10px 14px", marginBottom: 14, border: `1px solid ${C.border}` }}>{entry.notes}</div>
          )}
          {isMe && (
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <QuickUpdate label="Lottery"    options={LOTTERY_STATUSES}    onSelect={v => onUpdate(entry.id, { lotteryStatus: v })}    current={entry.lotteryStatus}    isOpen={openDropdown === "lottery"}    onToggle={() => setOpenDropdown(openDropdown === "lottery" ? null : "lottery")} />
              <QuickUpdate label="Processing" options={PROCESSING_STATUSES} onSelect={v => onUpdate(entry.id, { processingStatus: v })} current={entry.processingStatus} isOpen={openDropdown === "processing"} onToggle={() => setOpenDropdown(openDropdown === "processing" ? null : "processing")} />
              <QuickUpdate label="Final"      options={FINAL_STATUSES}      onSelect={v => onUpdate(entry.id, { finalStatus: v })}      current={entry.finalStatus}      isOpen={openDropdown === "final"}      onToggle={() => setOpenDropdown(openDropdown === "final" ? null : "final")} />
            </div>
          )}
          <div style={{ marginTop: 12, fontSize: 11, color: C.border, display: "flex", gap: 12, flexWrap: "wrap" }}>
            <span>Added {new Date(entry.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} at {new Date(entry.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span>
            {entry.updatedAt !== entry.createdAt && (
              <span style={{ color: C.muted }}>· Updated {new Date(entry.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} at {new Date(entry.updatedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}</span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Community Section ──────────────────────────────────────────────────────
interface CasesSectionProps {
  cases: H1BCase[];
  myCase: H1BCase | null;
  loading: boolean;
  error: string | null;
  onUpdate: (id: string, data: Partial<CaseFormState>) => Promise<unknown>;
  onGoAdd: () => void;
}

export function CasesSection({ cases, myCase, loading, error, onUpdate, onGoAdd }: CasesSectionProps) {
  const { palette: C } = useTheme();
  const { isMobile } = useBreak();
  const [filterLottery, setFilterLottery] = useState<Set<string>>(new Set());
  const [filterCap,     setFilterCap]     = useState<Set<string>>(new Set());
  const [filterWage,    setFilterWage]    = useState<Set<string>>(new Set());
  const [search,        setSearch]        = useState("");

  // Toggle a value in a Set; empty Set = "All"
  const toggle = (setter: React.Dispatch<React.SetStateAction<Set<string>>>, value: string) => {
    setter(prev => {
      const next = new Set(prev);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return next;
    });
  };
  const clearFilter = (setter: React.Dispatch<React.SetStateAction<Set<string>>>) => {
    setter(new Set());
  };

  const filtered = cases.filter(e => {
    if (filterLottery.size > 0 && !filterLottery.has(e.lotteryStatus)) return false;
    if (filterCap.size     > 0 && !filterCap.has(e.capType))           return false;
    if (filterWage.size    > 0 && !filterWage.has(e.wageLevel))        return false;
    if (search && !e.employer?.toLowerCase().includes(search.toLowerCase()) &&
        !e.consultant?.toLowerCase().includes(search.toLowerCase()))   return false;
    return true;
  });

  return (
    <div>
      {/* Stat row */}
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4,1fr)", gap: 10, marginBottom: 20 }}>
        {[
          { label: "Total Cases",  val: cases.length,                                                 icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>, col: undefined },
          { label: "Selected",     val: cases.filter(e => e.lotteryStatus === "Selected").length,     icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>, col: C.green },
          { label: "Approved",     val: cases.filter(e => e.finalStatus   === "Approved").length,     icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>, col: C.blue },
          { label: "Master's Cap", val: cases.filter(e => e.capType       === "Master's Cap").length, icon: <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c3 3 9 3 12 0v-5"/></svg>, col: C.purpleLight },
        ].map(s => (
          <div key={s.label} style={{ background: C.card, borderRadius: 18, padding: isMobile ? "14px 12px" : "18px 20px", border: `1px solid ${C.border}`, boxShadow: "0 2px 12px rgba(0,0,0,0.3)" }}>
            <div style={{ fontSize: 11, color: C.muted, marginBottom: 6, letterSpacing: 0.5, display: "flex", alignItems: "center", gap: 5 }}>{s.icon} {s.label}</div>
            <div style={{ fontSize: isMobile ? 22 : 28, fontWeight: 800, color: s.col ?? C.text, lineHeight: 1 }}>{s.val}</div>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div style={{ background: C.card, borderRadius: 20, border: `1px solid ${C.border}`, padding: "14px 18px", marginBottom: 20 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {/* Search */}
          <div style={{ position: "relative" }}>
            <span style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: C.muted, display: "flex" }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            </span>
            <input
              placeholder="Search employer or law firm…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: "100%", background: C.cardAlt, border: `1px solid ${C.border}`, borderRadius: 10, padding: "8px 12px 8px 34px", fontSize: 13, color: C.text, outline: "none", boxSizing: "border-box" }}
            />
          </div>
          {/* Chips — multi-select, scrollable */}
          <div style={{ display: "flex", gap: 6, overflowX: "auto", paddingBottom: 2 }}>
            <ChipBtn active={filterLottery.size === 0} onClick={() => clearFilter(setFilterLottery)}>
              All Lottery
            </ChipBtn>
            {LOTTERY_STATUSES.map(s => (
              <ChipBtn key={`lot-${s}`} active={filterLottery.has(s)} onClick={() => toggle(setFilterLottery, s)}>
                {s}
              </ChipBtn>
            ))}
            <span style={{ width: 1, background: C.border, flexShrink: 0, margin: "0 4px" }} />
            <ChipBtn active={filterCap.size === 0} onClick={() => clearFilter(setFilterCap)} accent="#0ea5e9">
              All Caps
            </ChipBtn>
            {CAP_TYPES.map(s => (
              <ChipBtn key={`cap-${s}`} active={filterCap.has(s)} onClick={() => toggle(setFilterCap, s)} accent="#0ea5e9">
                {s}
              </ChipBtn>
            ))}
            <span style={{ width: 1, background: C.border, flexShrink: 0, margin: "0 4px" }} />
            <ChipBtn active={filterWage.size === 0} onClick={() => clearFilter(setFilterWage)} accent="#f59e0b">
              All Wages
            </ChipBtn>
            {WAGE_LEVELS.map(s => (
              <ChipBtn key={`wage-${s}`} active={filterWage.has(s)} onClick={() => toggle(setFilterWage, s)} accent="#f59e0b">
                {s}
              </ChipBtn>
            ))}
          </div>
        </div>
      </div>

      {/* Cases list */}
      {loading ? (
        <div style={{ color: C.muted, textAlign: "center", padding: "60px 24px", fontSize: 13 }}>Loading…</div>
      ) : error ? (
        <div style={{ color: C.red, textAlign: "center", padding: "60px 24px", fontSize: 13 }}>{error}</div>
      ) : filtered.length === 0 ? (
        <div style={{ background: C.card, borderRadius: 20, border: `1px solid ${C.border}`, textAlign: "center", padding: "60px 24px" }}>
          <div style={{ display: "flex", justifyContent: "center", marginBottom: 14, color: C.muted }}>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/></svg>
          </div>
          <div style={{ fontSize: 17, fontWeight: 700, color: C.text }}>No cases yet</div>
          <div style={{ fontSize: 13, color: C.muted, marginTop: 6, marginBottom: 20 }}>Be the first to add your H-1B case!</div>
          <button onClick={onGoAdd} style={{ background: "linear-gradient(135deg,#7c4dff,#b47cff)", color: "#fff", border: "none", borderRadius: 14, padding: "13px 24px", fontSize: 14, fontWeight: 700, cursor: "pointer" }}>
            Add My Case →
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {filtered.map(entry => (
            <CaseCard key={entry.id} entry={entry} isMe={myCase?.id === entry.id} onUpdate={onUpdate} />
          ))}
        </div>
      )}
    </div>
  );
}
