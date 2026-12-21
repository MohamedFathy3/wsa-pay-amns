import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AuthProvider } from "@/features/auth/auth.hooks";
import { appConfig } from "@/shared/config/app.config";
import { AppToaster } from "@/shared/layout/app-toaster";
import { themeCss, themeScript } from "@/shared/layout/theme";
import { QueryProvider } from "@/shared/providers/query-provider";
import "./globals.css";

const { brand } = appConfig;

export const metadata: Metadata = {
  title: { default: `${brand.name} Admin`, template: `%s · ${brand.name}` },
  description: brand.description,
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    // The script sets data-theme before React loads, hence the suppression.
    <html lang="en" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: themeCss }} />
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <QueryProvider>
          <AuthProvider>{children}</AuthProvider>
          <AppToaster />
        </QueryProvider>
      </body>
    </html>
  );
}
