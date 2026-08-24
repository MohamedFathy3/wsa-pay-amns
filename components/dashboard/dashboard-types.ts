/* Dashboard contracts: data calculated once and passed to purpose-built visual sections. */
import type { ApiRecord } from "@/lib/api/types";

export type CurrencyTotal = { code: string; value: number; count: number };
export type TimelineItem = [label: string, count: number];
export type DashboardState = { wallets: ApiRecord[]; transactions: ApiRecord[]; members: ApiRecord[]; statuses: ApiRecord[]; loading: boolean; error: string; currency: string; setCurrency: (currency: string) => void; reload: () => void; currencyTotals: CurrencyTotal[]; inflow: number; outflow: number; attention: ApiRecord[]; timeline: TimelineItem[]; maxTimeline: number };
