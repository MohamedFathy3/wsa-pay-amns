/* Member endpoint: paginated member index. */
import { httpClient } from "@/lib/api/http-client";
import type { ApiRecord } from "@/lib/api/types";
export const memberListEndpoint = (body: ApiRecord, page = 1) => httpClient.index("/api/members/index", body, page);
