import type { Metadata } from "next";
import { ReconciliationPage } from "@/features/reconciliation/reconciliation-page";

export const metadata: Metadata = { title: "Bank reconciliation" };

export default function Page() {
  return <ReconciliationPage />;
}
