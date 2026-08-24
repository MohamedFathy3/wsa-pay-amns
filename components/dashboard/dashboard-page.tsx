"use client";

/* Dashboard page: compositional route surface; each ledger area owns its own UI implementation. */
import { ArrowRight, RefreshCw } from "lucide-react";
import { PageHeader, LoadState } from "@/components/admin/ui";
import { ActivitySection } from "./activity-section";
import { AttentionQueue } from "./attention-queue";
import { CurrencyRibbon } from "./currency-ribbon";
import { FlowSummary } from "./flow-summary";
import { RecentTransactions } from "./recent-transactions";
import { useDashboardData } from "./use-dashboard-data";

export function DashboardPage() { const dashboard = useDashboardData(); const review = () => document.getElementById("attention")?.scrollIntoView({ behavior: "smooth" }); return <><PageHeader title="Today’s financial ledger" description="A real-time operational view of WSA PAY records. Currency balances are always kept separate." actions={<><button className="quiet-action" onClick={dashboard.reload}><RefreshCw size={16} /> Refresh</button><button className="primary-action" onClick={review}>Review exceptions <ArrowRight size={17} /></button></>} /><LoadState loading={dashboard.loading} error={dashboard.error} />{!dashboard.loading && !dashboard.error && <><CurrencyRibbon totals={dashboard.currencyTotals} currency={dashboard.currency} memberCount={dashboard.members.length} onCurrencyChange={dashboard.setCurrency} /><FlowSummary currency={dashboard.currency} inflow={dashboard.inflow} outflow={dashboard.outflow} attentionCount={dashboard.attention.length} onReview={review} /><ActivitySection timeline={dashboard.timeline} maxTimeline={dashboard.maxTimeline} memberCount={dashboard.members.length} statusCount={dashboard.statuses.length} transactionCount={dashboard.transactions.length} /><AttentionQueue rows={dashboard.attention} /><RecentTransactions rows={dashboard.transactions.slice(0, 8)} /></>}</>; }
