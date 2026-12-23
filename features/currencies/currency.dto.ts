import { z } from "zod";
import { appConfig } from "@/shared/config/app.config";

/** POST /api/wallets/currency-status — turns a currency on/off for every member. */
export const currencyStatusDto = z.object({
  currency: z.enum(appConfig.mainCurrencies),
  active: z.boolean(),
});
export type CurrencyStatusInput = z.input<typeof currencyStatusDto>;
