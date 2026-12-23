import { BaseService } from "@/shared/api/base-service";
import { toDto } from "@/shared/api/dto";
import { httpClient } from "@/shared/api/http-client";
import { walletModel } from "@/features/wallets/wallet.model";
import { appConfig } from "@/shared/config/app.config";

type MainCurrency = (typeof appConfig.mainCurrencies)[number];
import { currencyStatusDto, type CurrencyStatusInput } from "./currency.dto";

export type CurrencyState = "on" | "off" | "mixed";

export interface CurrencyStatus {
  currency: MainCurrency;
  /** Member wallets in this currency. */
  wallets: number;
  activeWallets: number;
  state: CurrencyState;
}

/**
 * The API has no "read status" endpoint: the status lives on each wallet
 * (`active`), so it is worked out from the wallets of that currency.
 */
class CurrencyService extends BaseService {
  async statuses(): Promise<CurrencyStatus[]> {
    return Promise.all(
      appConfig.mainCurrencies.map(async currency => {
        const { rows } = await this.listAll("/api/wallets/index", walletModel, {
          filters: { currency },
        });
        const activeWallets = rows.filter(wallet => wallet.active).length;
        const state: CurrencyState =
          rows.length === 0 || activeWallets === rows.length
            ? "on"
            : activeWallets === 0
              ? "off"
              : "mixed";
        return { currency, wallets: rows.length, activeWallets, state };
      })
    );
  }

  setStatus(input: CurrencyStatusInput) {
    const dto = toDto(currencyStatusDto, input);
    return this.http.request("POST", "/api/wallets/currency-status", dto);
  }
}

export const currencyService = new CurrencyService(httpClient);
