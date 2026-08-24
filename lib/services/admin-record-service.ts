/* Administration record service: generic documented CRUD for settings and administrators. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiRecord } from "@/lib/api/types";

export const adminRecordService = {
  list: (endpoint: string, body: ApiRecord, page = 1) => httpClient.index(endpoint, body, page),
  create: (endpoint: string, values: ApiRecord | FormData) => httpClient.post(endpoint, values),
  update: (endpoint: string, values: ApiRecord | FormData) => httpClient.patch(endpoint, values),
  delete: (endpoint: string, ids: unknown[]) => httpClient.delete(endpoint, { ids }),
  restore: (endpoint: string, ids: unknown[]) => httpClient.post(endpoint, { ids }),
  setSettingActive: (settingId: string | number, active: boolean) => httpClient.put(`/api/setting/${settingId}/active`, { active }),
};
