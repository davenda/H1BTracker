"use client";

import { useTheme } from "@/context/theme";
import Link from "next/link";

export default function PrivacyPolicy() {
  const { palette: C } = useTheme();

  return (
    <div style={{ background: C.bg, color: C.text, minHeight: "100vh" }}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "48px 24px" }}>
        <Link
          href="/"
          style={{ color: C.purple, fontSize: 14, textDecoration: "none" }}
        >
          ← Back to Home
        </Link>

        <h1 style={{ fontSize: 32, fontWeight: 700, marginTop: 24 }}>
          Privacy Policy
        </h1>
        <p style={{ color: C.muted, marginTop: 8, fontSize: 14 }}>
          Last updated: March 31, 2026
        </p>

        <section style={{ marginTop: 32, lineHeight: 1.8 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 12 }}>
            1. Introduction
          </h2>
          <p>
            H‑1B Tracker (&quot;we&quot;, &quot;our&quot;, or &quot;the Service&quot;) is a
            community-driven tool that helps users track and share H‑1B visa
            lottery and processing outcomes. This Privacy Policy explains what
            information we collect, how we use it, and your rights regarding
            that information.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            2. Information We Collect
          </h2>
          <p><strong>Account information:</strong> When you sign in with Google,
            we receive your name, email address, and profile picture from your
            Google account. We use this solely to authenticate you and associate
            your case data with your account.
          </p>
          <p style={{ marginTop: 12 }}>
            <strong>Case data:</strong> Information you voluntarily submit about
            your H‑1B case, including employer name, wage level, cap type,
            lottery status, processing status, and any notes you provide.
          </p>
          <p style={{ marginTop: 12 }}>
            <strong>Automatically collected data:</strong> We may collect basic
            usage information such as pages visited and timestamps. We do not
            use third-party analytics or advertising trackers.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            3. How We Use Your Information
          </h2>
          <ul style={{ paddingLeft: 24 }}>
            <li>To authenticate your identity and manage your account.</li>
            <li>To display your submitted case data back to you.</li>
            <li>To generate anonymized, aggregate community statistics and insights.</li>
            <li>To operate, maintain, and improve the Service.</li>
          </ul>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            4. Data Sharing
          </h2>
          <p>
            We do <strong>not</strong> sell your personal information. Case data
            you submit is shared with the community in aggregate form through
            the Insights dashboard. Your email address is never publicly
            displayed. We may share data only if required by law.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            5. Data Storage &amp; Security
          </h2>
          <p>
            Your data is stored in a secure, hosted database. We use
            industry-standard security measures including encrypted connections
            (HTTPS) and secure authentication (OAuth 2.0). However, no method
            of transmission over the Internet is 100% secure.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            6. Your Rights
          </h2>
          <p>You may:</p>
          <ul style={{ paddingLeft: 24 }}>
            <li>View and update your case data at any time through the Service.</li>
            <li>Request deletion of your account and all associated data by contacting us.</li>
            <li>Revoke the Service&apos;s access to your Google account at any time via your{" "}
              <a
                href="https://myaccount.google.com/permissions"
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: C.purple }}
              >
                Google Account settings
              </a>.
            </li>
          </ul>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            7. Google API Services Usage Disclosure
          </h2>
          <p>
            H‑1B Tracker&apos;s use and transfer of information received from
            Google APIs adheres to the{" "}
            <a
              href="https://developers.google.com/terms/api-services-user-data-policy"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: C.purple }}
            >
              Google API Services User Data Policy
            </a>
            , including the Limited Use requirements. We only request access to
            your basic profile information (name, email, and profile picture)
            needed to sign you in.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            8. Cookies
          </h2>
          <p>
            We use essential cookies only for authentication session management.
            We do not use cookies for advertising or tracking purposes.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            9. Changes to This Policy
          </h2>
          <p>
            We may update this Privacy Policy from time to time. Changes will
            be posted on this page with an updated &quot;Last updated&quot; date.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            10. Contact
          </h2>
          <p>
            If you have any questions about this Privacy Policy or wish to
            request data deletion, please open an issue on our GitHub repository
            or contact the project maintainer.
          </p>
        </section>
      </div>
    </div>
  );
}

