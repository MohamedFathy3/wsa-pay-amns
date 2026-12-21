import type { Metadata } from "next";
import { LedgerPage } from "@/features/transactions/ledger-page";

export const metadata: Metadata = { title: "Transaction ledger" };

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  return <LedgerPage pending={status === "pending"} />;
}
