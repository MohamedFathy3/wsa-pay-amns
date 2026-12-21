import type { z } from "zod";
import {
  asRecord,
  currency,
  money,
  rawRecord,
  text,
} from "@/shared/api/fields";
import type { Tone } from "@/shared/ui/badge";
import { decodeEntryNote } from "./entry-note";

/** Values of `wallet_transactions.type` and how the screens name them. */
export const movements = {
  add: "Bank credit",
  deposit: "Deposit request",
  withdraw: "Withdrawal",
  transfer: "Internal payment",
  other: "Other",
} as const;
export type Movement = keyof typeof movements;

const movementOf = (type: string): Movement =>
  type !== "other" && type in movements ? (type as Movement) : "other";

export type EntryState = "recorded" | "pending" | "failed";

function stateOf(status: string): EntryState {
  if (status === "approved") return "recorded";
  if (status === "pending") return "pending";
  return "failed";
}

export const stateTone: Record<EntryState, Tone> = {
  recorded: "success",
  pending: "warning",
  failed: "danger",
};

export const transactionModel = rawRecord.transform(row => {
  const status = text(row.status).toLowerCase();
  const movement = movementOf(text(row.type).toLowerCase());
  const { reference, confirmedDate, note } = decodeEntryNote(
    text(row.description)
  );
  return {
    id: text(row.id),
    movement,
    state: stateOf(status),
    status: status || "unknown",
    amount: money(row.amount),
    currency: currency(row.currency),
    company: text(row.user_name),
    companyId: text(row.user_id),
    // Deposit requests repeat the member as the receiver.
    counterparty: movement === "transfer" ? text(row.to_user_name) : "",
    reference,
    confirmedDate,
    note,
    createdAt: text(row.created_at),
  };
});

export type Transaction = z.output<typeof transactionModel>;
