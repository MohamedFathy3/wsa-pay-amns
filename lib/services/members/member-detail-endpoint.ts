/* Member endpoint: fetch one member dossier. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiEnvelope, ApiRecord } from "@/lib/api/types";
export const memberDetailEndpoint = (memberId: string) => httpClient.get<ApiEnvelope<ApiRecord>>(`/api/members/${memberId}`);
