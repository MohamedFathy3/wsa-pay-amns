import type { Metadata } from "next";
import { CurrenciesPage } from "@/features/currencies/currencies-page";

export const metadata: Metadata = { title: "Currencies" };

export default function Page() {
  return <CurrenciesPage />;
}
