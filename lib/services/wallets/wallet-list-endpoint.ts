/* Wallet endpoint: paginated platform wallet index. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiRecord } from "@/lib/api/types";
export const walletListEndpoint = (body: ApiRecord, page = 1) => httpClient.index("/api/wallets/index", body, page);
