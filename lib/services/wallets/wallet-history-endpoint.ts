/* Wallet endpoint: member wallet movement index. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiRecord } from "@/lib/api/types";
export const walletHistoryEndpoint = (memberId: string, body: ApiRecord, page = 1) => httpClient.index(`/api/history-wallet-transactions/${memberId}/index`, body, page);
