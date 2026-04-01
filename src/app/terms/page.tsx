"use client";

import { useTheme } from "@/context/theme";
import Link from "next/link";

export default function TermsOfService() {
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
          Terms of Service
        </h1>
        <p style={{ color: C.muted, marginTop: 8, fontSize: 14 }}>
          Last updated: March 31, 2026
        </p>

        <section style={{ marginTop: 32, lineHeight: 1.8 }}>
          <h2 style={{ fontSize: 20, fontWeight: 600, marginBottom: 12 }}>
            1. Acceptance of Terms
          </h2>
          <p>
            By accessing or using H‑1B Tracker (&quot;the Service&quot;), you
            agree to be bound by these Terms of Service. If you do not agree,
            please do not use the Service.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            2. Description of Service
          </h2>
          <p>
            H‑1B Tracker is a free, community-driven platform that allows users
            to voluntarily share and view H‑1B visa lottery and processing
            outcomes. The Service provides aggregate statistics and insights
            based on user-submitted data.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            3. Not Legal Advice
          </h2>
          <p>
            The information provided on this Service is for{" "}
            <strong>informational purposes only</strong> and does not constitute
            legal advice. You should consult a qualified immigration attorney
            for advice regarding your specific situation.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            4. User Accounts
          </h2>
          <p>
            You may sign in using your Google account. You are responsible for
            maintaining the security of your account. You agree to provide
            accurate information when submitting case data.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            5. User-Submitted Content
          </h2>
          <p>
            By submitting case data to the Service, you represent that the
            information is truthful to the best of your knowledge. You grant
            the Service a non-exclusive, royalty-free license to use, display,
            and aggregate your submitted data for the purpose of operating the
            community dashboard and insights.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            6. Prohibited Conduct
          </h2>
          <p>You agree not to:</p>
          <ul style={{ paddingLeft: 24 }}>
            <li>Submit false, misleading, or spam data.</li>
            <li>Attempt to gain unauthorized access to other users&apos; accounts or data.</li>
            <li>Use the Service for any unlawful purpose.</li>
            <li>Scrape, crawl, or use automated means to access the Service without permission.</li>
            <li>Interfere with or disrupt the Service&apos;s infrastructure.</li>
          </ul>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            7. Data Accuracy
          </h2>
          <p>
            The Service relies on voluntarily submitted data from community
            members. We make <strong>no guarantees</strong> about the accuracy,
            completeness, or reliability of the data displayed. Use the
            information at your own risk.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            8. Limitation of Liability
          </h2>
          <p>
            The Service is provided &quot;as is&quot; and &quot;as available&quot;
            without warranties of any kind, either express or implied. In no
            event shall the Service or its maintainers be liable for any
            indirect, incidental, special, or consequential damages arising
            from your use of the Service.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            9. Termination
          </h2>
          <p>
            We reserve the right to suspend or terminate your access to the
            Service at any time, with or without cause. You may stop using the
            Service at any time and request deletion of your data.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            10. Changes to Terms
          </h2>
          <p>
            We may modify these Terms at any time. Continued use of the Service
            after changes constitutes your acceptance of the updated Terms.
          </p>

          <h2 style={{ fontSize: 20, fontWeight: 600, marginTop: 28, marginBottom: 12 }}>
            11. Contact
          </h2>
          <p>
            If you have questions about these Terms, please open an issue on
            our GitHub repository or contact the project maintainer.
          </p>
        </section>
      </div>
    </div>
  );
}

