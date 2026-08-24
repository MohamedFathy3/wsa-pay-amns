/* Member endpoint: application-form member creation. */
import { httpClient } from "@/lib/api/http-client";
export const memberApplicationEndpoint = (form: FormData) => httpClient.post("/api/application-form", form);
