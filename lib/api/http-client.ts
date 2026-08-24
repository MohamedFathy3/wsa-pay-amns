/* HTTP client: the only module permitted to attach session headers and parse Laravel responses. */
import { getStoredToken } from "./session";
import { ApiError, type ApiEnvelope, type ApiRecord } from "./types";

const baseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://apipay.wsa-elite.com").replace(/\/$/, "");
const json = (value: unknown) => JSON.stringify(value);

function messageFor(payload: unknown, status: number) {
  if (payload && typeof payload === "object") {
    const record = payload as ApiEnvelope<ApiRecord> & { errors?: Record<string, string[] | string> };
    if (record.message) return record.message;
    if (record.errors) return Object.values(record.errors).flat().join(" ");
  }
  return status === 401 ? "Your session has expired. Please sign in again." : "The platform could not complete this request.";
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const token = getStoredToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  headers.set("Accept", "application/json");
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const response = await fetch(`${baseUrl}${path}`, { ...options, headers, cache: "no-store" });
  const raw = await response.text();
  let payload: unknown = null;
  try { payload = raw ? JSON.parse(raw) : null; } catch { payload = raw; }
  if (response.status === 401 && typeof window !== "undefined") window.dispatchEvent(new Event("wsa-pay:unauthorized"));
  if (!response.ok || (payload && typeof payload === "object" && typeof (payload as ApiEnvelope).status === "number" && (payload as ApiEnvelope).status! >= 400)) throw new ApiError(messageFor(payload, response.status), response.status);
  return payload as T;
}

async function requestBlob(path: string, body: ApiRecord) {
  const headers = new Headers({ Accept: "application/pdf, application/octet-stream, application/json", "Content-Type": "application/json" });
  const token = getStoredToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const response = await fetch(`${baseUrl}${path}`, { method: "POST", headers, body: json(body), cache: "no-store" });
  if (!response.ok) { const raw = await response.text(); let payload: unknown = raw; try { payload = raw ? JSON.parse(raw) : null; } catch { /* text fallback */ } throw new ApiError(messageFor(payload, response.status), response.status); }
  return response.blob();
}

export const httpClient = {
  get: <T = ApiEnvelope>(path: string) => request<T>(path),
  post: <T = ApiEnvelope>(path: string, body: unknown = {}) => request<T>(path, { method: "POST", body: body instanceof FormData ? body : json(body) }),
  patch: <T = ApiEnvelope>(path: string, body: unknown) => request<T>(path, { method: "PATCH", body: body instanceof FormData ? body : json(body) }),
  put: <T = ApiEnvelope>(path: string, body: unknown) => request<T>(path, { method: "PUT", body: body instanceof FormData ? body : json(body) }),
  delete: <T = ApiEnvelope>(path: string, body?: unknown) => request<T>(path, { method: "DELETE", body: body === undefined ? undefined : json(body) }),
  index: <T = ApiEnvelope>(path: string, body: ApiRecord, page = 1) => request<T>(`${path}${page > 1 ? `?page=${page}` : ""}`, { method: "POST", body: json(body) }),
  download: (path: string, body: ApiRecord) => requestBlob(path, body),
};
