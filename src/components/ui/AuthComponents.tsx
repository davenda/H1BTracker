"use client";

import { useTheme } from "@/context/theme";
import { signIn, signOut, useSession } from "@/context/session";
import { useBreak } from "@/context/theme";

// ── Google "G" SVG logo ─────────────────────────────────────────
function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" style={{ flexShrink: 0 }}>
      <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.2l6.8-6.8C35.8 2.4 30.3 0 24 0 14.7 0 6.7 5.4 2.8 13.2l7.9 6.1C12.5 13.1 17.8 9.5 24 9.5z"/>
      <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v8.5h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.1z"/>
      <path fill="#FBBC05" d="M10.7 28.6A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.7-4.6l-7.9-6.1A23.9 23.9 0 0 0 0 24c0 3.9.9 7.5 2.8 10.7l7.9-6.1z"/>
      <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.2 1.5-5 2.3-8.3 2.3-6.2 0-11.5-3.6-13.3-8.8l-7.9 6.1C6.7 42.6 14.7 48 24 48z"/>
    </svg>
  );
}

// ── Compact user pill shown in navbar when logged in ────────────
export function NavUserPill() {
  const { palette: C } = useTheme();
  const { isMobile } = useBreak();
  const { data: session, status } = useSession();

  if (status === "loading") return (
    <div style={{ width: 32, height: 32, borderRadius: "50%", background: C.cardAlt, border: `1px solid ${C.border}` }} />
  );

  if (!session) return (
    <button
      onClick={() => signIn("google")}
      style={{
        display: "flex", alignItems: "center", gap: 8,
        background: "linear-gradient(135deg,#7c4dff,#b47cff)",
        color: "#fff", border: "none", borderRadius: 12,
        padding: isMobile ? "7px 10px" : "7px 14px",
        fontSize: 13, fontWeight: 700, cursor: "pointer",
        boxShadow: "0 4px 14px rgba(124,77,255,0.35)",
      }}
    >
      <GoogleLogo />
      {!isMobile && "Sign in"}
    </button>
  );

  const user = session.user!;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      {/* Avatar */}
      {user.image
        ? <img src={user.image} alt={user.name ?? ""} width={32} height={32} style={{ borderRadius: "50%", border: `2px solid ${C.purple}`, flexShrink: 0 }} />
        : <div style={{ width: 32, height: 32, borderRadius: "50%", background: "linear-gradient(135deg,#7c4dff,#b47cff)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 800, color: "#fff", flexShrink: 0 }}>
            {user.name?.[0]?.toUpperCase() ?? user.email?.[0]?.toUpperCase() ?? "?"}
          </div>
      }
      {/* Sign out */}
      <button onClick={() => signOut()} style={{
        background: "transparent", border: `1px solid ${C.border}`,
        borderRadius: 8, padding: "5px 10px", fontSize: 11,
        color: C.muted, cursor: "pointer", fontWeight: 600,
      }}>
        {isMobile ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
            <polyline points="16 17 21 12 16 7"/>
            <line x1="21" y1="12" x2="9" y2="12"/>
          </svg>
        ) : "Sign out"}
      </button>
    </div>
  );
}

// ── Full-page login gate shown instead of AddCaseForm ───────────
export function LoginGate({ onContinue }: { onContinue?: () => void }) {
  const { palette: C } = useTheme();
  const { data: session, status } = useSession();

  // Already signed in — proceed
  if (status !== "loading" && session) {
    onContinue?.();
    return null;
  }

  return (
    <div style={{
      background: C.card, borderRadius: 24, border: `1px solid ${C.border}`,
      boxShadow: "0 8px 40px rgba(0,0,0,0.35)", padding: "40px 32px",
      maxWidth: 420, margin: "0 auto", textAlign: "center",
    }}>
      <div style={{ width: 56, height: 56, borderRadius: 16, background: "linear-gradient(135deg,#7c4dff,#b47cff)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 20px", boxShadow: "0 6px 20px rgba(124,77,255,0.4)" }}>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L3 7v5c0 5.25 3.75 10.15 9 11.25C17.25 22.15 21 17.25 21 12V7L12 2z"/><polyline points="9 12 11 14 15 10"/></svg>
      </div>
      <div style={{ fontSize: 22, fontWeight: 800, color: C.text, marginBottom: 10 }}>Sign in to add your case</div>
      <div style={{ fontSize: 13, color: C.muted, marginBottom: 28, lineHeight: 1.6 }}>
        We use Google sign-in to ensure <strong style={{ color: C.text }}>one case per person</strong>.<br />
        Your email is never shown publicly.
      </div>
      <button
        onClick={() => signIn("google")}
        disabled={status === "loading"}
        style={{
          display: "flex", alignItems: "center", justifyContent: "center", gap: 12,
          width: "100%", padding: "14px 20px", borderRadius: 14, cursor: "pointer",
          background: "#fff", border: "1px solid #dde1f0",
          fontSize: 15, fontWeight: 700, color: "#1a1a2e",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
      >
        <GoogleLogo />
        Continue with Google
      </button>
      <p style={{ marginTop: 16, fontSize: 11, color: C.muted }}>
        By continuing you agree that your case data is public. Not legal advice.
      </p>
    </div>
  );
}

