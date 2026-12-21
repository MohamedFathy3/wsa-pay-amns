import type { Metadata } from "next";
import { BankAccountsPage } from "@/features/bank-accounts/bank-accounts-page";

export const metadata: Metadata = { title: "Bank instructions" };

export default function Page() {
  return <BankAccountsPage />;
}
