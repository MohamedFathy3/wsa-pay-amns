import { BaseService } from "@/shared/api/base-service";
import { toDto } from "@/shared/api/dto";
import { httpClient } from "@/shared/api/http-client";
import { listQueryDto } from "@/shared/api/list";
import {
  toApiFilters,
  type LedgerFilters,
  type LedgerScope,
} from "./transaction.filters";
import { transactionModel } from "./transaction.model";

class TransactionService extends BaseService {
  private readonly path = "/api/transactions/index";

  page(filters: LedgerFilters, scope: LedgerScope, page: number) {
    const query = { filters: toApiFilters(filters, scope) };
    return this.list(this.path, transactionModel, query, page);
  }

  all() {
    return this.listAll(this.path, transactionModel);
  }

  /** The PDF endpoint filters by currency, type and dates only. */
  statementPdf(memberId: string, filters: LedgerFilters) {
    const { currency, movement, from, to } = filters;
    const dto = toDto(listQueryDto, {
      filters: { currency, type: movement, from, to },
    });
    const path = `/api/history-wallet-transactions/${this.id(memberId)}/pdf`;
    return this.http.download(path, dto);
  }

  /** One entry's PDF receipt. */
  receipt(id: string) {
    return this.http.download(`/api/transactions-pdf/receipt/${this.id(id)}`);
  }

  approve(id: string) {
    const path = `/api/admin/wallet-transactions/${this.id(id)}/approve`;
    return this.http.request("POST", path);
  }
}

export const transactionService = new TransactionService(httpClient);
