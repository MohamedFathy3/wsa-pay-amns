/* Wallet endpoint: deposit or withdraw against an existing member wallet. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiRecord } from "@/lib/api/types";
export const walletTransactionEndpoint = (memberId: string, values: ApiRecord) => httpClient.post(`/api/members/${memberId}/wallet/transaction`, values);
