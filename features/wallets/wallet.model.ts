import type { z } from "zod";
import { currency, money, rawRecord, text } from "@/shared/api/fields";

export const walletModel = rawRecord.transform(row => ({
  id: text(row.id),
  currency: currency(row.currency),
  balance: money(row.balance),
}));
export type Wallet = z.output<typeof walletModel>;
