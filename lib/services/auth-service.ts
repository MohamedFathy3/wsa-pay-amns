/* Authentication service: administrator session endpoints only. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiEnvelope, ApiRecord } from "@/lib/api/types";

export const authService = {
  login(email: string, password: string) { const form = new FormData(); form.set("email", email); form.set("password", password); return httpClient.post<ApiEnvelope<ApiRecord>>("/api/admin/login", form); },
  logout: () => httpClient.post<ApiEnvelope>("/api/admin/logout"),
  current: () => httpClient.get<ApiEnvelope<ApiRecord>>("/api/admin/details"),
};
