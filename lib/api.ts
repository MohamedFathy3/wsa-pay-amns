/* Ledger Atelier integration: one guarded Laravel API gateway, with no credentials or business records embedded in the client. */
export type ApiRecord = Record<string, unknown>;

export type ApiEnvelope<T = unknown> = {
  data?: T;
  token?: string;
  message?: string;
  result?: string;
  status?: number;
  meta?: ApiRecord;
  links?: ApiRecord;
};

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 0) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const baseUrl = (process.env.NEXT_PUBLIC_API_BASE_URL || "https://apipay.wsa-elite.com").replace(/\/$/, "");
const tokenKey = "wsa_pay_admin_token";
const adminKey = "wsa_pay_admin";

export function getStoredToken() {
  return typeof window === "undefined" ? null : localStorage.getItem(tokenKey);
}

export function storeSession(token: string, admin: ApiRecord, persistent = true) {
  if (typeof window === "undefined") return;
  const store = persistent ? localStorage : sessionStorage;
  localStorage.removeItem(tokenKey);
  localStorage.removeItem(adminKey);
  sessionStorage.removeItem(tokenKey);
  sessionStorage.removeItem(adminKey);
  store.setItem(tokenKey, token);
  store.setItem(adminKey, JSON.stringify(admin));
}

export function getStoredAdmin(): ApiRecord | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(adminKey) || sessionStorage.getItem(adminKey);
  if (!raw) return null;
  try { return JSON.parse(raw) as ApiRecord; } catch { return null; }
}

export function clearStoredSession() {
  if (typeof window === "undefined") return;
  [localStorage, sessionStorage].forEach((store) => { store.removeItem(tokenKey); store.removeItem(adminKey); });
}

function tokenFromAnyStore() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(tokenKey) || sessionStorage.getItem(tokenKey);
}

function formatServerError(payload: unknown, status: number) {
  if (payload && typeof payload === "object") {
    const response = payload as ApiEnvelope<ApiRecord>;
    if (typeof response.message === "string" && response.message) return response.message;
    const errors = (payload as { errors?: Record<string, string[] | string> }).errors;
    if (errors) return Object.values(errors).flat().join(" ");
  }
  if (status === 401) return "Your session has expired. Please sign in again.";
  return "The platform could not complete this request.";
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const token = tokenFromAnyStore();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  headers.set("Accept", "application/json");
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");

  const response = await fetch(`${baseUrl}${path}`, { ...options, headers, cache: "no-store" });
  const text = await response.text();
  let payload: unknown = null;
  try { payload = text ? JSON.parse(text) : null; } catch { payload = text; }

  if (response.status === 401 && typeof window !== "undefined") window.dispatchEvent(new Event("wsa-pay:unauthorized"));
  if (!response.ok || (payload && typeof payload === "object" && typeof (payload as ApiEnvelope).status === "number" && (payload as ApiEnvelope).status! >= 400)) {
    throw new ApiError(formatServerError(payload, response.status), response.status);
  }
  return payload as T;
}

async function requestBlob(path: string, body: unknown): Promise<Blob> {
  const headers = new Headers({ Accept: "application/pdf, application/octet-stream, application/json" });
  const token = tokenFromAnyStore();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  headers.set("Content-Type", "application/json");
  const response = await fetch(`${baseUrl}${path}`, { method: "POST", headers, body: JSON.stringify(body), cache: "no-store" });
  if (!response.ok) {
    const text = await response.text();
    let payload: unknown = text;
    try { payload = text ? JSON.parse(text) : null; } catch { /* keep text as a fallback */ }
    throw new ApiError(formatServerError(payload, response.status), response.status);
  }
  return response.blob();
}

const json = (value: unknown) => JSON.stringify(value);

export const api = {
  login: (email: string, password: string) => {
    const form = new FormData();
    form.set("email", email);
    form.set("password", password);
    return request<ApiEnvelope<ApiRecord>>("/api/admin/login", { method: "POST", body: form });
  },
  logout: () => request<ApiEnvelope>("/api/admin/logout", { method: "POST" }),
  currentAdmin: () => request<ApiEnvelope<ApiRecord>>("/api/admin/details"),
  get: <T = ApiEnvelope>(path: string) => request<T>(path),
  post: <T = ApiEnvelope>(path: string, body: unknown = {}) => request<T>(path, { method: "POST", body: body instanceof FormData ? body : json(body) }),
  patch: <T = ApiEnvelope>(path: string, body: unknown) => request<T>(path, { method: "PATCH", body: body instanceof FormData ? body : json(body) }),
  put: <T = ApiEnvelope>(path: string, body: unknown) => request<T>(path, { method: "PUT", body: body instanceof FormData ? body : json(body) }),
  delete: <T = ApiEnvelope>(path: string, body?: unknown) => request<T>(path, { method: "DELETE", body: body === undefined ? undefined : json(body) }),
  index: <T = ApiEnvelope>(path: string, body: ApiRecord, page = 1) => request<T>(`${path}${page > 1 ? `?page=${page}` : ""}`, { method: "POST", body: json(body) }),
  download: (path: string, body: ApiRecord) => requestBlob(path, body),
};
