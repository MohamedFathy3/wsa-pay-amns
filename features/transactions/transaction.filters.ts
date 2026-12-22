import type { ListQuery } from "@/shared/api/list";
import { dayKey } from "@/shared/lib/date";
import type { Movement, Transaction } from "./transaction.model";

export type LedgerFilters = {
  currency: string;
  movement: Movement | "";
  status: "" | "pending" | "approved";
  /** Either party belongs to this network (whole-platform ledger only). */
  network_id: string;
  from: string;
  to: string;
};

/** The whole platform, one member's own entries, or transfers they received. */
export type LedgerScope = { memberId?: string; received?: boolean };

export const emptyFilters: LedgerFilters = {
  currency: "",
  movement: "",
  status: "",
  network_id: "",
  from: "",
  to: "",
};

export function toApiFilters(
  { movement, ...filters }: LedgerFilters,
  { memberId = "", received }: LedgerScope = {}
): ListQuery["filters"] {
  // The API stores a transfer once, under the sender.
  return received
    ? { ...filters, type: "transfer", to_user_id: memberId }
    : { ...filters, type: movement, user_id: memberId };
}

/**
 * Laravel ignores filters it does not know. Checking each returned row means
 * the screen never shows a row that contradicts the chosen filter.
 */
export function matchesFilters(row: Transaction, filters: LedgerFilters) {
  const day = dayKey(row.createdAt);
  return (
    (!filters.currency || row.currency === filters.currency) &&
    (!filters.movement || row.movement === filters.movement) &&
    (!filters.status || row.status === filters.status) &&
    (!filters.from || day >= filters.from) &&
    (!filters.to || (day !== "" && day <= filters.to))
  );
}
