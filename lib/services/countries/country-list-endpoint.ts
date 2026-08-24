/* Country endpoint: reference country records. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiRecord } from "@/lib/api/types";
export const countryListEndpoint = (body: ApiRecord, page = 1) => httpClient.index("/api/country/index", body, page);
