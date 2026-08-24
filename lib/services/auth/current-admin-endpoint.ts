/* Auth endpoint: current administrator identity request. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiEnvelope, ApiRecord } from "@/lib/api/types";
export const currentAdminEndpoint = () => httpClient.get<ApiEnvelope<ApiRecord>>("/api/admin/details");
