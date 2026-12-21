import type { Transaction } from "@/features/transactions/transaction.model";
import type { Wallet } from "@/features/wallets/wallet.model";
import { dayKey } from "@/shared/lib/date";
import { sumMoney } from "@/shared/lib/money";

const isInternal = ({ movement }: Transaction) => movement === "transfer";

const total = (rows: Transaction[]) => sumMoney(rows.map(row => row.amount));

/** One currency at a time; currencies are never added together. */
export function overviewMetrics(
  wallets: Wallet[],
  transactions: Transaction[],
  currency: string
) {
  const settled = transactions.filter(
    row => row.currency === currency && row.state === "recorded"
  );
  const internal = settled.filter(isInternal);

  const days = new Map<string, Transaction[]>();
  for (const row of internal) {
    const day = dayKey(row.createdAt);
    if (day) days.set(day, [...(days.get(day) ?? []), row]);
  }

  return {
    held: sumMoney(
      wallets
        .filter(wallet => wallet.currency === currency)
        .map(wallet => wallet.balance)
    ),
    credits: total(
      settled.filter(
        row => row.movement === "add" || row.movement === "deposit"
      )
    ),
    returns: total(settled.filter(row => row.movement === "withdraw")),
    internal: total(internal),
    activity: [...days]
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-7)
      .map(([day, rows]) => ({ day, value: total(rows) })),
    pending: transactions.filter(row => row.state === "pending").length,
    unknownCurrency: [...wallets, ...transactions].filter(row => !row.currency)
      .length,
  };
}
