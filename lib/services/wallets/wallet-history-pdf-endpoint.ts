/* Wallet endpoint: PDF export of member wallet movement history. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiRecord } from "@/lib/api/types";
export const walletHistoryPdfEndpoint = (memberId: string, body: ApiRecord) => httpClient.download(`/api/history-wallet-transactions/${memberId}/pdf`, body);
