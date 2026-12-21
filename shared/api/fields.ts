import { z } from "zod";
import { appConfig, type Currency } from "@/shared/config/app.config";
import { parseMoney } from "@/shared/lib/money";

/**
 * Tolerant readers for API responses: Laravel resources mix camelCase,
 * snake_case, numbers as strings and nested objects.
 */
export type RawRecord = Record<string, unknown>;

export const rawRecord = z.record(z.string(), z.unknown());

export const asRecord = (value: unknown): RawRecord =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as RawRecord)
    : {};

export const asRecords = (value: unknown): RawRecord[] =>
  Array.isArray(value) ? value.map(asRecord) : [];

/** First non-empty text among the given values. Objects are read by name. */
export function text(...values: unknown[]): string {
  for (const value of values) {
    if (value === null || value === undefined || value === "") continue;
    if (typeof value === "object") {
      const { displayName, display_name, name } = asRecord(value);
      const nested: string = text(displayName, display_name, name);
      if (nested) return nested;
      continue;
    }
    return String(value);
  }
  return "";
}

export const money = (...values: unknown[]) =>
  parseMoney(values.find(value => value !== null && value !== undefined));

export const flag = (value: unknown) =>
  value === true || value === 1 || value === "1" || value === "true";

/** Empty when the API gives no recognised currency; it is never guessed. */
export function currency(...values: unknown[]): Currency | "" {
  for (const value of values) {
    const record = asRecord(value);
    const code = text(record.code, record.name, value).toUpperCase();
    const match = appConfig.currencies.find(item => item === code);
    if (match) return match;
  }
  return "";
}
