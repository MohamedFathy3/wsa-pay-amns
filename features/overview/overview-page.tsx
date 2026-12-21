"use client";

import {
  ArrowDownLeft,
  ArrowUpRight,
  BookOpen,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useActiveMembers } from "@/features/members/member.hooks";
import { TransactionTable } from "@/features/transactions/transaction-table";
import { useAllTransactions } from "@/features/transactions/transaction.hooks";
import { useWallets } from "@/features/wallets/wallet.hooks";
import { appConfig, type Currency } from "@/shared/config/app.config";
import { formatMoney } from "@/shared/lib/money";
import { Badge } from "@/shared/ui/badge";
import { Card } from "@/shared/ui/card";
import { Field, Select } from "@/shared/ui/field";
import { Notice } from "@/shared/ui/notice";
import { PageHeader } from "@/shared/ui/page-header";
import { Empty, Failed, Loading } from "@/shared/ui/states";
import { ActivityChart } from "./activity-chart";
import { overviewMetrics } from "./overview.metrics";

const { routes, currencies, brand } = appConfig;
const linkStyle = "text-primary-dark font-semibold hover:underline";

function Metric({
  icon: Icon,
  label,
  value,
  note,
  query,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  note: string;
  query: { isPending: boolean; isError: boolean };
}) {
  return (
    <div className="border-line bg-surface hover:border-primary/50 rounded-lg border p-4 transition-[border-color,translate,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-[22px]">
      <Icon size={20} className="text-primary" aria-hidden />
      <h2 className="mt-4 text-xs font-bold text-label">{label}</h2>
      {query.isPending ? (
        <div
          className="my-4 h-7 w-3/4 animate-pulse rounded bg-track"
          aria-label="Loading"
        />
      ) : (
        <p
          key={value}
          className="animate-value my-4 text-lg font-bold tracking-tight break-words tabular-nums sm:text-2xl"
        >
          {query.isError ? "Unavailable" : value}
        </p>
      )}
      <p className="text-muted text-[11px] leading-4">{note}</p>
    </div>
  );
}

export function OverviewPage() {
  const [currency, setCurrency] = useState<Currency>(currencies[0]);
  const wallets = useWallets();
  const transactions = useAllTransactions();
  const activeMembers = useActiveMembers();

  const metrics = useMemo(
    () =>
      overviewMetrics(
        wallets.data?.rows ?? [],
        transactions.data?.rows ?? [],
        currency
      ),
    [wallets.data, transactions.data, currency]
  );
  const activityNote =
    transactions.data && !transactions.data.complete
      ? `Latest ${transactions.data.rows.length.toLocaleString("en-US")} records only`
      : "All recorded activity";
  const walletNote =
    wallets.data && !wallets.data.complete
      ? `First ${wallets.data.rows.length.toLocaleString("en-US")} wallets only`
      : "Current liability to all members";

  return (
    <>
      <PageHeader
        title="Financial overview"
        description="Bank movements and internal member payments, shown separately."
        eyebrow={
          <p className="text-primary-dark mb-3 text-[11px] font-bold tracking-[0.13em] uppercase">
            {brand.name} {brand.area}
          </p>
        }
        actions={
          <div className="w-[140px]">
            <Field label="Currency">
              <Select
                value={currency}
                onChange={event => setCurrency(event.target.value as Currency)}
              >
                {currencies.map(code => (
                  <option key={code}>{code}</option>
                ))}
              </Select>
            </Field>
          </div>
        }
      />

      {metrics.unknownCurrency > 0 && (
        <div className="mb-5">
          <Notice>
            {metrics.unknownCurrency} records came without a recognised currency
            and are not included in these totals.
          </Notice>
        </div>
      )}

      <div className="stagger grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Metric
          icon={Users}
          label="Member balances held"
          value={formatMoney(metrics.held, currency)}
          note={walletNote}
          query={wallets}
        />
        <Metric
          icon={ArrowDownLeft}
          label="Confirmed bank credits"
          value={formatMoney(metrics.credits, currency)}
          note={activityNote}
          query={transactions}
        />
        <Metric
          icon={ArrowUpRight}
          label="Withdrawals and returns"
          value={formatMoney(metrics.returns, currency)}
          note={activityNote}
          query={transactions}
        />
        <Metric
          icon={BookOpen}
          label="Internal payment volume"
          value={formatMoney(metrics.internal, currency)}
          note={activityNote}
          query={transactions}
        />
      </div>

      <div className="my-6 grid gap-6 xl:my-[46px] xl:grid-cols-[3fr_2fr]">
        <Card
          title="Internal payment activity"
          aside={<Badge tone="success">{currency}</Badge>}
        >
          <p className="text-muted">
            Last seven days with payments. Transfers leave bank funds unchanged.
          </p>
          {transactions.isPending ? (
            <Loading />
          ) : transactions.isError ? (
            <Failed
              error={transactions.error}
              onRetry={() => void transactions.refetch()}
            />
          ) : metrics.activity.length ? (
            <ActivityChart data={metrics.activity} currency={currency} />
          ) : (
            <Empty title={`No ${currency} payments yet`} />
          )}
        </Card>
        <Card title="Bank reconciliation">
          <p className="text-muted leading-6">
            Compare member liabilities with the actual bank balance.
          </p>
          <p className="text-primary-dark my-6 text-[30px] font-bold tracking-tight tabular-nums">
            {wallets.isPending
              ? "…"
              : wallets.isError
                ? "Unavailable"
                : formatMoney(metrics.held, currency)}
          </p>
          <Link
            href={routes.reconciliation}
            className="border-primary text-primary-dark hover:bg-primary-soft inline-flex transition-colors min-h-[43px] items-center rounded-md border px-[18px] text-[13px] font-bold"
          >
            Review reconciliation
          </Link>
          <div className="border-line mt-6 space-y-2 border-t pt-6">
            <p>
              <b>{activeMembers.data?.toLocaleString("en-US") ?? "—"}</b> active
              member companies
            </p>
            <p>
              <b>{transactions.data ? metrics.pending : "—"}</b> requests
              waiting for approval{" "}
              {metrics.pending > 0 && (
                <Link
                  href={`${routes.transactions}?status=pending`}
                  className={linkStyle}
                >
                  Review
                </Link>
              )}
            </p>
          </div>
        </Card>
      </div>

      <Card
        title="Recent activity"
        aside={
          <Link href={routes.transactions} className={linkStyle}>
            View full ledger →
          </Link>
        }
      >
        <TransactionTable
          rows={transactions.data?.rows.slice(0, 6)}
          query={transactions}
        />
      </Card>
    </>
  );
}
