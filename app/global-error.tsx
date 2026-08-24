"use client";

/* Ledger Atelier: error recovery remains calm, direct, and independent from authenticated financial workflows. */
import { useEffect } from "react";

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, background: "#f5f4f3", color: "#252231", fontFamily: "DM Sans, system-ui, sans-serif" }}>
        <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: "24px" }}>
          <section style={{ width: "min(460px, 100%)", padding: "36px", border: "1px solid #e8e4e8", borderRadius: "16px", background: "#fffefd", boxShadow: "0 16px 45px rgba(51,31,67,.07)" }}>
            <p style={{ margin: 0, color: "#45186f", fontSize: "11px", fontWeight: 700, letterSpacing: ".12em" }}>WSA PAY ADMIN</p>
            <h1 style={{ margin: "10px 0", fontFamily: "Manrope, system-ui, sans-serif", fontSize: "27px" }}>The workspace needs to reload.</h1>
            <p style={{ margin: 0, color: "#777284", lineHeight: 1.6 }}>No changes were made to your financial records. Reload the page to restore the secure administration workspace.</p>
            <button type="button" onClick={reset} style={{ marginTop: "24px", minHeight: "40px", padding: "0 15px", border: 0, borderRadius: "9px", color: "#fff", background: "#45186f", cursor: "pointer", fontWeight: 700 }}>Reload workspace</button>
          </section>
        </main>
      </body>
    </html>
  );
}
