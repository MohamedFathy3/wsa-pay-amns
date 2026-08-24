/* System bank service: WSA PAY-owned beneficiary and settlement account endpoint. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiRecord } from "@/lib/api/types";

export const systemBankService = { create: (values: ApiRecord) => httpClient.post("/api/bank-account", values) };
