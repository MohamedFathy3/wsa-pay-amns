/* Wallet endpoint: open a new currency wallet for a member. */
import { httpClient } from "@/lib/api/http-client";
export const walletCreateEndpoint = (memberId: string, currency: string, balance: number) => httpClient.post(`/api/members/${memberId}/wallet`, { currency, balance });
