import { encodeEntryNote } from "@/features/transactions/entry-note";
import { BaseService } from "@/shared/api/base-service";
import { toDto } from "@/shared/api/dto";
import { httpClient } from "@/shared/api/http-client";
import type { Currency } from "@/shared/config/app.config";
import {
  createWalletDto,
  walletTransactionDto,
  type Entry,
  type EntryType,
} from "./wallet.dto";
import { walletModel } from "./wallet.model";

class WalletService extends BaseService {
  all() {
    return this.listAll("/api/wallets/index", walletModel);
  }

  open(memberId: string, currency: Currency, balance: number) {
    const dto = toDto(createWalletDto, { currency, balance });
    const path = `/api/members/${this.id(memberId)}/wallet`;
    return this.http.request("POST", path, dto);
  }

  record(memberId: string, type: EntryType, entry: Entry) {
    const dto = toDto(walletTransactionDto, {
      type,
      currency: entry.currency,
      balance: entry.amount,
      description: encodeEntryNote(entry),
    });
    const path = `/api/members/${this.id(memberId)}/wallet/transaction`;
    return this.http.request("POST", path, dto);
  }
}

export const walletService = new WalletService(httpClient);
