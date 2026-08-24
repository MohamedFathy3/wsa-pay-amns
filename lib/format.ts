/* Ledger Atelier utility: currency values remain labelled and are never totaled across currencies without conversion. */
import type { ApiEnvelope, ApiRecord } from "@/lib/api/types";

export const asRecord = (value: unknown): ApiRecord => value && typeof value === "object" && !Array.isArray(value) ? value as ApiRecord : {};
export const asArray = (value: unknown): ApiRecord[] => Array.isArray(value) ? value.filter((item) => item && typeof item === "object") as ApiRecord[] : [];

export function unwrapRows(payload: unknown): ApiRecord[] {
  const envelope = asRecord(payload) as ApiEnvelope<unknown>;
  const direct = envelope.data ?? payload;
  if (Array.isArray(direct)) return asArray(direct);
  const nested = asRecord(direct).data;
  return asArray(nested);
}

export function unwrapMeta(payload: unknown): ApiRecord {
  const envelope = asRecord(payload) as ApiEnvelope;
  return asRecord(envelope.meta);
}

export function numberValue(value: unknown) {
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  if (typeof value === "string") { const numeric = Number(value.replace(/,/g, "")); return Number.isFinite(numeric) ? numeric : 0; }
  return 0;
}

export function getAmount(row: ApiRecord) {
  return numberValue(row.amount ?? row.balance ?? row.total ?? row.value);
}

export function getCurrency(row: ApiRecord) {
  const value = row.currency ?? row.currency_code ?? row.code;
  return typeof value === "string" && ["USD", "EUR", "GBP"].includes(value.toUpperCase()) ? value.toUpperCase() : "USD";
}

export function formatMoney(value: unknown, currency = "USD") {
  const amount = numberValue(value);
  const symbol = currency === "EUR" ? "€" : currency === "GBP" ? "£" : "$";
  return `${symbol}${new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(amount)} ${currency}`;
}

export function formatDate(value: unknown) {
  if (!value) return "—";
  const date = new Date(String(value));
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(date);
}

export function rowLabel(row: ApiRecord) {
  return String(row.name ?? row.display_name ?? row.email ?? row.company ?? row.id ?? "Record");
}

export function statusClass(value: unknown) {
  const status = String(value ?? "unknown").toLowerCase();
  if (["completed", "active", "approved", "success", "paid", "add"].some((key) => status.includes(key))) return "status-success";
  if (["pending", "processing", "review"].some((key) => status.includes(key))) return "status-pending";
  if (["failed", "rejected", "cancelled", "inactive", "withdraw"].some((key) => status.includes(key))) return "status-danger";
  return "status-neutral";
}
