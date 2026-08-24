/* Member endpoint: delegated sub-account creation. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiRecord } from "@/lib/api/types";
export const subaccountCreateEndpoint = (memberId: string, values: ApiRecord) => httpClient.post(`/api/members/${memberId}/sub-accounts`, values);
