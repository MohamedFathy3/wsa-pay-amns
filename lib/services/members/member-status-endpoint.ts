/* Member endpoint: member lifecycle status update. */
import { httpClient } from "@/lib/api/http-client";
export const memberStatusEndpoint = (memberId: string, status: string) => httpClient.post(`/api/members/${memberId}/status`, { status });
