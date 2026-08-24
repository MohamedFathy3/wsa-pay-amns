/* Wallet endpoint: approve a pending administrative wallet transaction. */
import { httpClient } from "@/lib/api/http-client";
export const walletApproveEndpoint = (transactionId: string | number) => httpClient.post(`/api/admin/wallet-transactions/${transactionId}/approve`);
