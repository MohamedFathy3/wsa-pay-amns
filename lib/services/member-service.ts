/* Member service: dossier, status, application, and sub-account endpoints. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiEnvelope, ApiRecord } from "@/lib/api/types";

export const memberService = {
  get: (memberId: string) => httpClient.get<ApiEnvelope<ApiRecord>>(`/api/members/${memberId}`),
  list: (body: ApiRecord, page = 1) => httpClient.index("/api/members/index", body, page),
  createApplication: (form: FormData) => httpClient.post("/api/application-form", form),
  changeStatus: (memberId: string, status: string) => httpClient.post(`/api/members/${memberId}/status`, { status }),
  createSubAccount: (memberId: string, values: ApiRecord) => httpClient.post(`/api/members/${memberId}/sub-accounts`, values),
};
