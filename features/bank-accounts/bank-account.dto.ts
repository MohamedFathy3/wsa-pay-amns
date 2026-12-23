import { z } from "zod";
import { appConfig } from "@/shared/config/app.config";

const text = z.string().trim().max(255, "Use up to 255 characters");
const required = text.min(1, "This field is required");

/**
 * POST /api/setting and PATCH /api/setting/{id}. In this backend a "setting" is
 * one company receiving account, and `active` publishes it to members.
 * /api/bank-account is not used: it saves the account under a member whose id
 * equals the administrator's id.
 */
export const bankAccountDto = z.object({
  account_name: required,
  account_type: z.enum(["AccountNumber", "IBAN"]),
  account_number: required,
  bank_name: required,
  /** The currency this account receives. Empty when not set. */
  currency: z.union([z.enum(appConfig.mainCurrencies), z.literal("")]),
  bank_country: text,
  beneficiary_bank: text,
  beneficiary_bank_address: text,
  swift: text,
  routing_number: text,
  beneficiary_name: text,
  beneficiary_address: text,
  beneficiary_account_number: text,
  active: z.boolean(),
});
export type BankAccountInput = z.infer<typeof bankAccountDto>;

/** The backend updates only the fields it receives. */
export const updateBankAccountDto = bankAccountDto.partial();

export const bankAccountLabels: Record<
  Exclude<keyof BankAccountInput, "active">,
  string
> = {
  account_name: "Account holder",
  bank_name: "Bank name",
  currency: "Currency",
  account_type: "Account type",
  account_number: "Account number / IBAN",
  swift: "SWIFT / BIC",
  routing_number: "Routing number",
  bank_country: "Bank country",
  beneficiary_name: "Beneficiary name",
  beneficiary_account_number: "Beneficiary account number",
  beneficiary_address: "Beneficiary address",
  beneficiary_bank: "Beneficiary bank",
  beneficiary_bank_address: "Beneficiary bank address",
};
export const bankAccountFields = Object.keys(
  bankAccountLabels
) as (keyof typeof bankAccountLabels)[];
