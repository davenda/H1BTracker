"use client";
import { useState, useRef } from "react";
import { useTheme } from "@/context/theme";
import { useBreak } from "@/context/theme";
import { Avatar } from "@/components/ui/Avatar";
import { Pill } from "@/components/ui/StatusPill";
import type { H1BCase, CaseFormState } from "@/types";
import { LOTTERY_STATUSES, CASE_STATUS_MAIN, CASE_STATUS_RFE, mergeCaseStatus, splitCaseStatus } from "@/types";


/** Mask an email: dave@example.com → d***@example.com */
function maskEmail(email: string) {
  const [local, domain] = email.split("@");
  if (!domain) return email;
  return `${local[0]}***@${domain}`;
}

function RadioSection({ label, current, options, onSelect }: {
  label: string; current: string; options: readonly string[]; onSelect: (v: string) => void;
}) {
  const { palette: C } = useTheme();
  const [localVal, setLocalVal] = useState(current);
  const prevRef = useRef<string>(current);

  const handleClick = (v: string) => {
    if (v === localVal) {
      const prev = prevRef.current;
      prevRef.current = localVal;
      setLocalVal(prev);
      onSelect(prev);
    } else {
      prevRef.current = localVal;
      setLocalVal(v);
      onSelect(v);
    }
  };

  return (
    <div>
      <div style={{ fontSize: 11, color: C.purpleLight, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>{label}</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {options.map(o => (
          <button key={o} onClick={() => handleClick(o)} style={{
            display: "flex", alignItems: "center", gap: 10, textAlign: "left", cursor: "pointer",
            background: localVal === o ? "linear-gradient(135deg,rgba(124,77,255,0.15),rgba(180,124,255,0.08))" : C.cardAlt,
            border: localVal === o ? `1.5px solid ${C.purple}` : `1px solid ${C.border}`,
            borderRadius: 12, padding: "9px 14px",
          }}>
            <div style={{ width: 16, height: 16, borderRadius: "50%", flexShrink: 0, border: localVal === o ? `5px solid ${C.purple}` : `2px solid ${C.muted}` }} />
            <span style={{ fontSize: 13, fontWeight: localVal === o ? 700 : 400, color: localVal === o ? C.text : C.muted }}>{o}</span>
            {localVal === o && <Pill label={o} />}
          </button>
        ))}
      </div>
    </div>
  );
}

// ── Processing Type toggle ─────────────────────────────────────────────────
function ProcessingTypeToggle({ isPremium, onChange }: { isPremium: boolean; onChange: (v: boolean) => void }) {
  const { palette: C } = useTheme();
  const [local, setLocal] = useState(isPremium);
  const toggle = (v: boolean) => { setLocal(v); onChange(v); };
  return (
    <div>
      <div style={{ fontSize: 11, color: C.purpleLight, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 12 }}>Processing Type</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {([["Regular Processing", false], ["Premium Processing", true]] as [string, boolean][]).map(([label, val]) => (
          <button key={label} onClick={() => toggle(val)} style={{
            display: "flex", alignItems: "center", gap: 10, textAlign: "left", cursor: "pointer",
            background: local === val ? "linear-gradient(135deg,rgba(124,77,255,0.15),rgba(180,124,255,0.08))" : C.cardAlt,
            border: local === val ? `1.5px solid ${C.purple}` : `1px solid ${C.border}`,
            borderRadius: 12, padding: "9px 14px",
          }}>
            <div style={{ width: 16, height: 16, borderRadius: "50%", flexShrink: 0, border: local === val ? `5px solid ${C.purple}` : `2px solid ${C.muted}` }} />
            <span style={{ fontSize: 13, fontWeight: local === val ? 700 : 400, color: local === val ? C.text : C.muted }}>{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

interface MyCaseViewProps {
  entry: H1BCase;
  onUpdate: (id: string, data: Partial<CaseFormState>) => Promise<unknown>;
  onDelete: () => Promise<void>;
}

export function MyCaseView({ entry, onUpdate, onDelete }: MyCaseViewProps) {
  const { palette: C } = useTheme();
  const { isMobile } = useBreak();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const currentCaseStatus = mergeCaseStatus(entry.processingStatus, entry.finalStatus);
  const isPremiumProcessing = entry.processingStatus === "Premium Processing";

  const handleCaseStatusUpdate = (status: string) => {
    const { processingStatus, finalStatus } = splitCaseStatus(status as import("@/types").CaseStatus);
    onUpdate(entry.id, { processingStatus, finalStatus });
  };

  const handleProcessingTypeUpdate = (isPremium: boolean) => {
    if (isPremium) {
      onUpdate(entry.id, { processingStatus: "Premium Processing" });
    } else {
      // Revert to In Progress (keep existing finalStatus)
      onUpdate(entry.id, { processingStatus: "In Progress" });
    }
  };

  return (
    <div>
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: C.text }}>Your Case</div>
        <div style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>Update your statuses — changes are live in the community.</div>
      </div>

      <div style={{ background: C.card, borderRadius: 20, border: `1px solid ${C.purple}`, boxShadow: `0 0 24px ${C.purpleGlow}`, padding: 24 }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
          <Avatar seed={entry.employer} size={48} />
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 800, fontSize: 18, color: C.text }}>{entry.employer}</div>
            <div style={{ fontSize: 13, color: C.muted, marginTop: 2 }}>{entry.consultant || "No consultant listed"} · {entry.wageLevel} · {entry.capType}</div>
          </div>
        </div>

        {/* Timestamps */}
        <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 24, fontSize: 11, color: C.muted }}>
          <span>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: "-1px", marginRight: 4 }}><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            Added {new Date(entry.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} at {new Date(entry.createdAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
          </span>
          {entry.updatedAt !== entry.createdAt && (
            <span style={{ color: C.purpleLight }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: "-1px", marginRight: 4 }}><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
              Updated {new Date(entry.updatedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} at {new Date(entry.updatedAt).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
            </span>
          )}
          {entry.selectionDate && (
            <span style={{ color: C.green }}>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ verticalAlign: "-1px", marginRight: 4 }}><polyline points="20 6 9 17 4 12"/></svg>
              Selected {new Date(entry.selectionDate).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })} at {new Date(entry.selectionDate).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })}
            </span>
          )}
        </div>

        {/* Email row */}
        <div style={{ background: C.cardAlt, borderRadius: 12, padding: "14px 16px", marginBottom: 24, border: `1px solid ${C.border}` }}>
          <div style={{ fontSize: 11, color: C.purpleLight, fontWeight: 700, letterSpacing: 1, textTransform: "uppercase", marginBottom: 8 }}>Email Address</div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke={C.muted} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <span style={{ fontSize: 13, color: entry.email ? C.text : C.muted }}>
              {entry.email ? maskEmail(entry.email) : "No email on record"}
            </span>
          </div>
          <p style={{ margin: "8px 0 0", fontSize: 10, color: C.muted }}>Locked to your Google account · never shown publicly</p>
        </div>

        {/* Radio selectors */}
        <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: 20, marginBottom: 28 }}>
          <RadioSection
            label="Lottery Status"
            current={entry.lotteryStatus}
            options={LOTTERY_STATUSES}
            onSelect={v => onUpdate(entry.id, { lotteryStatus: v })}
          />
          {entry.lotteryStatus === "Selected" && (
            <>
              <RadioSection
                label="Case Status"
                current={currentCaseStatus}
                options={CASE_STATUS_MAIN}
                onSelect={handleCaseStatusUpdate}
              />
              <RadioSection
                label="RFE"
                current={currentCaseStatus}
                options={CASE_STATUS_RFE}
                onSelect={handleCaseStatusUpdate}
              />
              <ProcessingTypeToggle
                isPremium={isPremiumProcessing}
                onChange={handleProcessingTypeUpdate}
              />
            </>
          )}
        </div>

        {/* Delete zone */}
        <div style={{ borderTop: `1px solid ${C.border}`, paddingTop: 20 }}>
          {!confirmDelete ? (
            <button onClick={() => setConfirmDelete(true)} style={{ background: "transparent", border: `1px solid ${C.border}`, color: C.muted, borderRadius: 10, padding: "8px 16px", fontSize: 12, cursor: "pointer", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 6 }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
              Remove My Case
            </button>
          ) : (
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <span style={{ fontSize: 13, color: C.red, fontWeight: 600 }}>Are you sure? This cannot be undone.</span>
              <button onClick={onDelete} style={{ background: "linear-gradient(135deg,#f87171,#fb923c)", color: "#fff", border: "none", borderRadius: 10, padding: "7px 16px", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>Yes, Delete</button>
              <button onClick={() => setConfirmDelete(false)} style={{ background: "transparent", border: `1px solid ${C.border}`, color: C.muted, borderRadius: 10, padding: "7px 14px", fontSize: 12, cursor: "pointer" }}>Cancel</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
