/* Auth endpoint: administrator logout request. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiEnvelope } from "@/lib/api/types";
export const logoutEndpoint = () => httpClient.post<ApiEnvelope>("/api/admin/logout");
