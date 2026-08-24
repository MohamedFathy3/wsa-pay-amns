/* Country endpoint: active/inactive state update. */
import { httpClient } from "@/lib/api/http-client";
export const countryActiveEndpoint = (countryId: string | number, active: boolean) => httpClient.put(`/api/country/${countryId}/active`, { active });
