"use client";
import { useState, useEffect } from "react";
import { useTheme } from "@/context/theme";
import { useBreak } from "@/context/theme";
import { useSession } from "@/context/session";
import type { CaseFormState } from "@/types";
import { WAGE_LEVELS, CAP_TYPES, LOTTERY_STATUSES } from "@/types";

const DEFAULT: CaseFormState = {
  email: "", employer: "", consultant: "N/A", wageLevel: "", capType: "",
  lotteryStatus: "Pending", processingStatus: "Not Started", finalStatus: "Pending",
  selectionDate: "", notes: "",
};

interface AddCaseFormProps {
  onCreate: (payload: CaseFormState & { userId: string }) => Promise<unknown>;
}

// ── These MUST be at module level so React doesn't remount them on every render ──

function SegBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  const { palette: C } = useTheme();
  return (
    <button onClick={onClick} style={{
      background: active ? "linear-gradient(135deg,#7c4dff,#b47cff)" : C.cardAlt,
      color: active ? "#fff" : C.muted,
      border: active ? "none" : `1px solid ${C.border}`,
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

// ── Main form component ─────────────────────────────────────────────────────

export function AddCaseForm({ onCreate }: AddCaseFormProps) {
  const { palette: C } = useTheme();
  const { isMobile } = useBreak();
  const { data: session } = useSession();
  const [form, setForm] = useState<CaseFormState>(DEFAULT);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      await onCreate({ ...form, userId });
      setForm(DEFAULT);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to submit.");
    } finally {
      setSaving(false);
    }
  };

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
            <DarkInput placeholder="e.g. Google" value={form.employer} onChange={v => set("employer", v)} />
          </FormField>
          <FormField label="Immigration Consultant / Law Firm" optional>
            <DarkInput placeholder="e.g. Berry Appleman & Leiden" value={form.consultant} onChange={v => set("consultant", v)} />
          </FormField>
          <FormField label="Current Lottery Status">
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {LOTTERY_STATUSES.map(s => <SegBtn key={s} active={form.lotteryStatus === s} onClick={() => set("lotteryStatus", s)}>{s}</SegBtn>)}
            </div>
          </FormField>
          {form.lotteryStatus === "Selected" && (
            <FormField label="Selection Date & Time" optional hint="when you received selection notification">
              <DarkInput
                type="datetime-local"
                placeholder=""
                value={form.selectionDate}
                onChange={v => set("selectionDate", v)}
              />
            </FormField>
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
