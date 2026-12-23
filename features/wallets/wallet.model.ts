import type { z } from "zod";
import { currency, flag, money, rawRecord, text } from "@/shared/api/fields";

export const walletModel = rawRecord.transform(row => ({
  id: text(row.id),
  currency: currency(row.currency),
  balance: money(row.balance),
  /** Turned off for all members via /wallets/currency-status. */
  active:
    row.active === undefined || row.active === null ? true : flag(row.active),
}));
export type Wallet = z.output<typeof walletModel>;
