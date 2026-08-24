/* Wallet service: real wallets, financial movements, history, and exports. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiRecord } from "@/lib/api/types";

export const walletService = {
  list: (body: ApiRecord, page = 1) => httpClient.index("/api/wallets/index", body, page),
  create: (memberId: string, currency: string, balance: number) => httpClient.post(`/api/members/${memberId}/wallet`, { currency, balance }),
  transact: (memberId: string, values: ApiRecord) => httpClient.post(`/api/members/${memberId}/wallet/transaction`, values),
  history: (memberId: string, body: ApiRecord, page = 1) => httpClient.index(`/api/history-wallet-transactions/${memberId}/index`, body, page),
  exportHistory: (memberId: string, body: ApiRecord) => httpClient.download(`/api/history-wallet-transactions/${memberId}/pdf`, body),
  approve: (transactionId: string | number) => httpClient.post(`/api/admin/wallet-transactions/${transactionId}/approve`),
};
