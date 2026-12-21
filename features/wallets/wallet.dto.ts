import { z } from "zod";
import { appConfig } from "@/shared/config/app.config";
import { dayKey } from "@/shared/lib/date";
import { positiveAmount } from "@/shared/lib/money";

const currency = z.enum(appConfig.currencies, "Choose a currency");
const amount = z.number().positive().multipleOf(0.01);

/** POST /api/members/{id}/wallet */
export const createWalletDto = z.object({ currency, balance: amount });

/** POST /api/members/{id}/wallet/transaction */
export const walletTransactionDto = z.object({
  type: z.enum(["add", "withdraw"]),
  currency,
  balance: amount,
  // VARCHAR(255) in the database.
  description: z.string().trim().min(1).max(255),
});

export const createWalletForm = z.object({ balance: positiveAmount });

/** What the administrator types when recording a credit or a return. */
export const entryForm = z.object({
  currency,
  amount: positiveAmount,
  reference: z
    .string()
    .trim()
    .min(1, "Enter the bank reference")
    .max(80, "Use up to 80 characters")
    .regex(/^[^|]*$/, "The | character is not allowed"),
  confirmedDate: z
    .string()
    .min(1, "Choose the confirmation date")
    .refine(value => value <= dayKey(new Date()), "The date is in the future"),
  // Leaves room for the reference and date inside the same 255 characters.
  note: z
    .string()
    .trim()
    .min(1, "Enter a description")
    .max(140, "Use up to 140 characters"),
  confirmed: z.boolean().refine(Boolean, "Confirm this before continuing"),
});
export type EntryInput = z.input<typeof entryForm>;
export type Entry = z.output<typeof entryForm>;
export type EntryType = z.infer<typeof walletTransactionDto>["type"];
