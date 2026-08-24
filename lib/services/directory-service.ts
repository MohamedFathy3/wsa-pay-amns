/* Directory service: reference data used by member and country workflows. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiRecord } from "@/lib/api/types";

export const countryService = {
  list: (body: ApiRecord, page = 1) => httpClient.index("/api/country/index", body, page),
  setActive: (countryId: string | number, active: boolean) => httpClient.put(`/api/country/${countryId}/active`, { active }),
};
