/* Ledger Atelier: restrained editorial financial operations design with WSA Ledger Violet as the decision signal. */
import type { Metadata } from "next";
import "./globals.css";
import "./member.css";
import "./ledger-auth.css";
import "./workspaces.css";
import { AuthProvider } from "@/components/auth-provider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "WSA PAY Admin",
  description: "WSA PAY financial operations platform for administrators.",
  icons: { icon: "/manus-storage/wsa-pay-mark_ea6056e5.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}<Toaster position="top-right" richColors closeButton toastOptions={{ className: "wsa-toast" }} /></AuthProvider>
      </body>
    </html>
  );
}
