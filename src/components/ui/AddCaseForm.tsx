"use client";
import { useState, useEffect, useRef } from "react";
import { useTheme } from "@/context/theme";
import { useBreak } from "@/context/theme";
import { useSession } from "@/context/session";
import type { CaseFormState, H1BCase } from "@/types";
import { WAGE_LEVELS, CAP_TYPES, LOTTERY_STATUSES, CASE_STATUS_MAIN, CASE_STATUS_RFE, splitCaseStatus } from "@/types";

const DEFAULT: CaseFormState = {
  email: "", employer: "", consultant: "", wageLevel: "", capType: "",
  lotteryStatus: "Pending", processingStatus: "Not Started", finalStatus: "Not Started",
  selectionDate: "", notes: "",
};

interface AddCaseFormProps {
  onCreate: (payload: CaseFormState & { userId: string }) => Promise<unknown>;
  cases?: H1BCase[];
}

// ── These MUST be at module level so React doesn't remount them on every render ──

function SegBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  const { palette: C } = useTheme();
  return (
    <button onClick={onClick} style={{
      background: active ? "linear-gradient(135deg,#7c4dff,#b47cff)" : C.cardAlt,
      color: active ? "#fff" : C.muted,
      border: active ? "1.5px solid rgba(124,77,255,0.5)" : `1.5px solid ${C.border}`,
      borderRadius: 10, padding: "8px 16px", fontSize: 13, fontWeight: 600,
      cursor: "pointer", boxShadow: active ? "0 4px 16px rgba(124,77,255,0.35)" : "none",
    }}>{children}</button>
  );
}

function FormField({ label, optional, hint, children }: { label: string; optional?: boolean; hint?: string; children: React.ReactNode }) {
  const { palette: C } = useTheme();
  return (
    <div>
      <label style={{ display: "block", fontSize: 11, fontWeight: 700, color: C.muted, letterSpacing: 0.8, textTransform: "uppercase", marginBottom: 10 }}>
        {label}
        {optional && <span style={{ fontWeight: 400, marginLeft: 6, color: C.border, textTransform: "none" }}>(optional)</span>}
        {hint && <span style={{ fontWeight: 400, marginLeft: 6, color: C.muted, textTransform: "none", fontSize: 10 }}>{hint}</span>}
      </label>
      {children}
    </div>
  );
}

function DarkInput({ placeholder, value, onChange, type = "text", readOnly = false }: {
  placeholder: string; value: string; onChange: (v: string) => void; type?: string; readOnly?: boolean;
}) {
  const { palette: C, isDark } = useTheme();
  return (
    <input
      type={type}
      readOnly={readOnly}
      style={{ width: "100%", background: C.cardAlt, border: `1px solid ${C.border}`, borderRadius: 12, padding: "11px 14px", fontSize: 13, color: readOnly ? C.muted : C.text, outline: "none", boxSizing: "border-box", cursor: readOnly ? "default" : "text", opacity: readOnly ? 0.7 : 1, colorScheme: isDark ? "dark" : "light" }}
      placeholder={placeholder} value={value} onChange={e => !readOnly && onChange(e.target.value)}
    />
  );
}

// ── Autocomplete Input ──────────────────────────────────────────────────────
function AutocompleteInput({ placeholder, value, onChange, suggestions }: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  suggestions: string[];
}) {
  const { palette: C } = useTheme();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = value.trim().length > 0
    ? suggestions
        .filter(s => s.toLowerCase().includes(value.toLowerCase()) && s.toLowerCase() !== value.toLowerCase())
        .sort((a, b) => {
          const aS = a.toLowerCase().startsWith(value.toLowerCase());
          const bS = b.toLowerCase().startsWith(value.toLowerCase());
          if (aS && !bS) return -1;
          if (!aS && bS) return 1;
          return a.localeCompare(b);
        })
        .slice(0, 6)
    : [];

  const lq = value.toLowerCase();

  return (
    <div ref={ref} style={{ position: "relative" }}>
      <input
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={e => { onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        style={{
          width: "100%", background: C.cardAlt,
          border: `1px solid ${open && filtered.length > 0 ? C.purple : C.border}`,
          borderRadius: open && filtered.length > 0 ? "12px 12px 0 0" : 12,
          padding: "11px 14px", fontSize: 13, color: C.text,
          outline: "none", boxSizing: "border-box", transition: "border-color 0.15s",
        }}
      />
      {open && filtered.length > 0 && (
        <div style={{
          position: "absolute", top: "100%", left: 0, right: 0, zIndex: 100,
          background: C.card, border: `1px solid ${C.purple}`, borderTop: "none",
          borderRadius: "0 0 12px 12px", overflow: "hidden",
          boxShadow: "0 8px 24px rgba(0,0,0,0.4)",
        }}>
          {filtered.map((s, i) => {
            const li = s.toLowerCase().indexOf(lq);
            return (
              <button
                key={s}
                onMouseDown={e => { e.preventDefault(); onChange(s); setOpen(false); }}
                style={{
                  display: "block", width: "100%", padding: "9px 14px",
                  border: "none", borderTop: i > 0 ? `1px solid ${C.border}` : "none",
                  background: "transparent", cursor: "pointer", textAlign: "left",
                  fontSize: 13, color: C.text,
                }}
                onMouseEnter={e => (e.currentTarget.style.background = C.cardAlt)}
                onMouseLeave={e => (e.currentTarget.style.background = "transparent")}
              >
                {li >= 0 ? (
                  <>
                    {s.slice(0, li)}
                    <strong style={{ color: C.purpleLight }}>{s.slice(li, li + lq.length)}</strong>
                    {s.slice(li + lq.length)}
                  </>
                ) : s}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Main form component ─────────────────────────────────────────────────────

export function AddCaseForm({ onCreate, cases = [] }: AddCaseFormProps) {
  const { palette: C } = useTheme();
  const { isMobile } = useBreak();
  const { data: session } = useSession();
  const [form, setForm] = useState<CaseFormState>(DEFAULT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Track premium vs regular as a UI toggle; merged into processingStatus on submit
  const [isPremium, setIsPremium] = useState(false);
  const [caseStatus, setCaseStatus] = useState<string>("Not Started");

  // Pre-fill email from Google session
  useEffect(() => {
    if (session?.user?.email) {
      setForm(f => ({ ...f, email: session.user!.email! }));
    }
  }, [session]);

  const set = (k: keyof CaseFormState, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
  };

  const valid = !!(form.wageLevel && form.capType && form.employer);

  const handleSubmit = async () => {
    if (!valid || saving) return;
    setSaving(true);
    setError(null);
    try {
      const userId = session?.user?.id ?? crypto.randomUUID();
      const { processingStatus: ps, finalStatus } = splitCaseStatus(caseStatus as import("@/types").CaseStatus);
      const processingStatus = isPremium ? "Premium Processing" : ps;
      await onCreate({ ...form, lotteryStatus: form.lotteryStatus || "Pending", processingStatus, finalStatus, consultant: form.consultant.trim() || "N/A", userId });
      setForm(DEFAULT);
      setIsPremium(false);
      setCaseStatus("Not Started");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to submit.");
    } finally {
      setSaving(false);
    }
  };

  const employerSuggestions = Array.from(new Set(cases.map(c => c.employer).filter(Boolean) as string[])).sort();
  const consultantSuggestions = Array.from(new Set(cases.map(c => c.consultant).filter(Boolean) as string[])).sort();

  return (
    <div style={{ maxWidth: isMobile ? "100%" : 580 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: C.text }}>Add Your Case</div>
        <div style={{ fontSize: 13, color: C.muted, marginTop: 4 }}>
          Share your H-1B journey with the community. <strong style={{ color: C.yellow }}>One case per person.</strong>
        </div>
      </div>
      <div style={{ background: C.card, borderRadius: 20, border: `1px solid ${C.border}`, boxShadow: "0 2px 12px rgba(0,0,0,0.3)", padding: 28 }}>
        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>

          {/* Email — locked to Google session */}
          <FormField label="Email Address" hint="from your Google account · private">
            <div style={{ position: "relative" }}>
              <DarkInput type="email" placeholder="you@example.com" value={form.email} onChange={() => {}} readOnly />
              <span style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", display: "flex", color: C.muted }}>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
              </span>
            </div>
            <p style={{ margin: "6px 0 0", fontSize: 11, color: C.muted }}>Locked to your Google account. Never shown publicly.</p>
          </FormField>

          <FormField label="Wage Level">
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {WAGE_LEVELS.map(w => <SegBtn key={w} active={form.wageLevel === w} onClick={() => set("wageLevel", w)}>{w}</SegBtn>)}
            </div>
          </FormField>
          <FormField label="Cap Category">
            <div style={{ display: "flex", gap: 8 }}>
              {CAP_TYPES.map(c => <SegBtn key={c} active={form.capType === c} onClick={() => set("capType", c)}>{c}</SegBtn>)}
            </div>
          </FormField>
          <FormField label="Employer / Petitioner">
            <AutocompleteInput
              placeholder="e.g. Google"
              value={form.employer}
              onChange={v => set("employer", v)}
              suggestions={employerSuggestions}
            />
          </FormField>
          <FormField label="Immigration Consultant / Law Firm" optional>
            <AutocompleteInput
              placeholder="e.g. Berry Appleman & Leiden"
              value={form.consultant}
              onChange={v => set("consultant", v)}
              suggestions={consultantSuggestions}
            />
          </FormField>
          <FormField label="Current Lottery Status">
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {LOTTERY_STATUSES.map(s => <SegBtn key={s} active={form.lotteryStatus === s} onClick={() => set("lotteryStatus", form.lotteryStatus === s ? "" : s)}>{s}</SegBtn>)}
            </div>
          </FormField>
          {form.lotteryStatus === "Selected" && (
            <>
              <FormField label="Selection Date & Time" optional hint="when you received selection notification">
                <DarkInput
                  type="datetime-local"
                  placeholder=""
                  value={form.selectionDate}
                  onChange={v => set("selectionDate", v)}
                />
              </FormField>

              {/* Single unified status field — two groups */}
              <FormField label="Case Status">
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {CASE_STATUS_MAIN.map(s => (
                    <SegBtn key={s} active={caseStatus === s} onClick={() => setCaseStatus(prev => prev === s ? "Not Started" : s)}>
                      {s}
                    </SegBtn>
                  ))}
                </div>
              </FormField>

              {/* RFE — separate category */}
              <FormField label="RFE">
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {CASE_STATUS_RFE.map(s => (
                    <SegBtn key={s} active={caseStatus === s} onClick={() => setCaseStatus(prev => prev === s ? "Not Started" : s)}>
                      {s}
                    </SegBtn>
                  ))}
                </div>
              </FormField>

              {/* Processing Type — always separate from status */}
              <FormField label="Processing Type">
                <div style={{ display: "flex", gap: 8 }}>
                  <SegBtn active={!isPremium} onClick={() => setIsPremium(false)}>
                    Regular Processing
                  </SegBtn>
                  <SegBtn active={isPremium} onClick={() => setIsPremium(true)}>
                    Premium Processing
                  </SegBtn>
                </div>
              </FormField>
            </>
          )}
          <FormField label="Notes" optional>
            <textarea
              style={{ width: "100%", background: C.cardAlt, border: `1px solid ${C.border}`, borderRadius: 12, padding: "11px 14px", fontSize: 13, color: C.text, outline: "none", boxSizing: "border-box", height: 80, resize: "none" }}
              placeholder="Any notes about your case…"
              value={form.notes}
              onChange={e => set("notes", e.target.value)}
            />
          </FormField>

          {error && <p style={{ margin: 0, fontSize: 12, color: C.red }}>{error}</p>}

          <button onClick={handleSubmit} disabled={!valid || saving} style={{
            background: !valid || saving ? C.cardAlt : "linear-gradient(135deg,#7c4dff,#b47cff)",
            color: !valid || saving ? C.muted : "#fff",
            border: "none", borderRadius: 14, padding: "13px 24px",
            fontSize: 14, fontWeight: 700, cursor: !valid || saving ? "not-allowed" : "pointer",
            width: "100%", boxShadow: !valid || saving ? "none" : "0 4px 20px rgba(124,77,255,0.4)",
          }}>
            {saving ? "Saving…" : "Post to Community →"}
          </button>
          <p style={{ margin: 0, fontSize: 11, color: C.muted, textAlign: "center" }}>Visible to all community users. Not legal advice.</p>
        </div>
      </div>
    </div>
  );
}
