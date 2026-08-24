/* Module service: documented index and CRUD endpoints configured by the admin module registry. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiRecord } from "@/lib/api/types";

export const moduleService = {
  list: (endpoint: string, body: ApiRecord, page = 1) => httpClient.index(endpoint, body, page),
  create: (endpoint: string, values: ApiRecord | FormData) => httpClient.post(endpoint, values),
  update: (endpoint: string, values: ApiRecord | FormData) => httpClient.patch(endpoint, values),
  remove: (endpoint: string, ids: unknown[]) => httpClient.delete(endpoint, { ids }),
  restore: (endpoint: string, ids: unknown[]) => httpClient.post(endpoint, { ids }),
};
