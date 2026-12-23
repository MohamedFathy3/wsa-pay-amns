import { z } from "zod";
import { BaseService } from "@/shared/api/base-service";
import { toDto } from "@/shared/api/dto";
import { flag } from "@/shared/api/fields";
import { httpClient } from "@/shared/api/http-client";
import { appConfig } from "@/shared/config/app.config";
import { walletModel } from "@/features/wallets/wallet.model";
import { currencyStatusDto, type CurrencyStatusInput } from "./currency.dto";

type MainCurrency = (typeof appConfig.mainCurrencies)[number];

export interface CurrencyStatus {
  currency: MainCurrency;
  active: boolean;
  /** Member wallets in this currency. With none, the API reports `false` and the switch has nothing to change. */
  wallets: number;
}

/** GET /api/wallets/currencies-status → { message: { data: [{ currency, active }] } } */
const statusesModel = z
  .object({
    message: z.object({
      data: z.array(
        z.object({ currency: z.string(), active: z.unknown() }).passthrough()
      ),
    }),
  })
  .transform(({ message }) => message.data);

/** Reads `active` from the update reply ({message: {currency, active}}). */
export function activeFromReply(reply: unknown, fallback: boolean): boolean {
  const message = (reply as { message?: unknown } | null)?.message;
  const value = (message as { active?: unknown } | null)?.active;
  if (typeof value === "boolean") return value;
  if (typeof value === "number") return value !== 0;
  if (typeof value === "string")
    return !["0", "false"].includes(value.toLowerCase());
  return fallback;
}

class CurrencyService extends BaseService {
  /** The three main currencies, in config order, with their on/off status. */
  async statuses(): Promise<CurrencyStatus[]> {
    const [payload, counts] = await Promise.all([
      this.http.request("GET", "/api/wallets/currencies-status"),
      Promise.all(
        appConfig.mainCurrencies.map(async currency => {
          const page = await this.list("/api/wallets/index", walletModel, {
            filters: { currency },
            perPage: 1,
          });
          return page.total;
        })
      ),
    ]);
    const rows = statusesModel.parse(payload);
    return appConfig.mainCurrencies.map((currency, index) => {
      const row = rows.find(item => item.currency.toUpperCase() === currency);
      // A currency the API leaves out is treated as on (members still see it).
      return {
        currency,
        active: row ? flag(row.active) : true,
        wallets: counts[index] ?? 0,
      };
    });
  }

  setStatus(input: CurrencyStatusInput) {
    const dto = toDto(currencyStatusDto, input);
    return this.http.request("POST", "/api/wallets/currency-status", dto);
  }
}

export const currencyService = new CurrencyService(httpClient);
