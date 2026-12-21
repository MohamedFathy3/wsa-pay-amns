import { z } from "zod";

/** Amounts are compared and added in cents, so 0.1 + 0.2 stays exact. */
export const toCents = (value: number) => Math.round(value * 100);

export const sumMoney = (values: number[]) =>
  values.reduce((total, value) => total + toCents(value), 0) / 100;

export function parseMoney(value: unknown): number {
  const number =
    typeof value === "string" ? Number(value.replace(/,/g, "")) : value;
  return typeof number === "number" && Number.isFinite(number) ? number : 0;
}

const formatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatMoney = (value: number, currency = "") =>
  `${currency} ${formatter.format(value)}`.trim();

/** Text from an amount input, validated and converted to a number. */
export const amountInput = z
  .string()
  .trim()
  .regex(/^\d{1,12}(\.\d{1,2})?$/, "Enter an amount like 1500 or 1500.50")
  .transform(Number);

export const positiveAmount = amountInput.refine(value => value > 0, {
  message: "Amount must be more than zero",
});
