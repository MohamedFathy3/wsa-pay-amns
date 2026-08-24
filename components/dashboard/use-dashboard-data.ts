"use client";

/* Dashboard data hook: aggregates live API records and exposes presentation-ready ledger metrics. */
import { useCallback, useEffect, useMemo, useState } from "react";
import type { ApiRecord } from "@/lib/api/types";
import { moduleService } from "@/lib/services/module-service";
import { walletService } from "@/lib/services/wallet-service";
import { getAmount, getCurrency, unwrapRows } from "@/lib/format";
import { useAuth } from "@/components/auth-provider";
import type { DashboardState } from "./dashboard-types";

export function useDashboardData(): DashboardState {
  const { loading: authLoading } = useAuth(); const [wallets, setWallets] = useState<ApiRecord[]>([]); const [transactions, setTransactions] = useState<ApiRecord[]>([]); const [members, setMembers] = useState<ApiRecord[]>([]); const [statuses, setStatuses] = useState<ApiRecord[]>([]); const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [currency, setCurrency] = useState("USD");
  const reload = useCallback(async () => { setLoading(true); setError(""); const body = { filters: {}, orderBy: "id", orderByDirection: "desc", perPage: 100, paginate: 1, deleted: false }; const results = await Promise.allSettled([walletService.list(body), moduleService.list("/api/transactions/index", body), moduleService.list("/api/members/index", body), moduleService.list("/api/users/statuses", body)]); if (!results.some((item) => item.status === "fulfilled")) setError("The connected API did not return dashboard data. Check the API origin and administrator permission."); setWallets(results[0].status === "fulfilled" ? unwrapRows(results[0].value) : []); setTransactions(results[1].status === "fulfilled" ? unwrapRows(results[1].value) : []); setMembers(results[2].status === "fulfilled" ? unwrapRows(results[2].value) : []); setStatuses(results[3].status === "fulfilled" ? unwrapRows(results[3].value) : []); setLoading(false); }, []);
  useEffect(() => { if (!authLoading) reload(); }, [authLoading, reload]);
  const currencyTotals = useMemo(() => ["USD", "EUR", "GBP"].map((code) => { const rows = wallets.filter((row) => getCurrency(row) === code); return { code, value: rows.reduce((sum, row) => sum + getAmount(row), 0), count: rows.length }; }), [wallets]);
  const selectedTransactions = useMemo(() => transactions.filter((row) => getCurrency(row) === currency), [transactions, currency]); const inflow = selectedTransactions.filter((row) => ["add", "deposit", "credit"].some((type) => String(row.type ?? "").toLowerCase().includes(type))).reduce((sum, row) => sum + getAmount(row), 0); const outflow = selectedTransactions.filter((row) => ["withdraw", "payment", "transfer", "debit"].some((type) => String(row.type ?? "").toLowerCase().includes(type))).reduce((sum, row) => sum + getAmount(row), 0); const attention = transactions.filter((row) => ["pending", "processing", "failed", "rejected"].some((status) => String(row.status ?? row.type ?? "").toLowerCase().includes(status))).slice(0, 5); const timeline = useMemo(() => { const buckets = new Map<string, number>(); transactions.forEach((row) => { const raw = row.created_at ?? row.createdAt ?? row.date; const label = raw ? new Date(String(raw)).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : "Unknown"; buckets.set(label, (buckets.get(label) ?? 0) + 1); }); return [...buckets.entries()].slice(-7); }, [transactions]); const maxTimeline = Math.max(1, ...timeline.map(([, total]) => total));
  return { wallets, transactions, members, statuses, loading, error, currency, setCurrency, reload, currencyTotals, inflow, outflow, attention, timeline, maxTimeline };
}
