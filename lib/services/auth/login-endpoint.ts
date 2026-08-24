/* Auth endpoint: administrator login request. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiEnvelope, ApiRecord } from "@/lib/api/types";
export function loginEndpoint(email: string, password: string) { const form = new FormData(); form.set("email", email); form.set("password", password); return httpClient.post<ApiEnvelope<ApiRecord>>("/api/admin/login", form); }
