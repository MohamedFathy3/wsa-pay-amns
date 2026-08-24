/* API session storage: browser-only persistence with a single key contract. */
import type { ApiRecord } from "./types";

export const sessionKeys = { token: "wsa_pay_admin_token", admin: "wsa_pay_admin" } as const;

export function getStoredToken() {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(sessionKeys.token) || sessionStorage.getItem(sessionKeys.token);
}

export function getStoredAdmin(): ApiRecord | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(sessionKeys.admin) || sessionStorage.getItem(sessionKeys.admin);
  if (!raw) return null;
  try { return JSON.parse(raw) as ApiRecord; } catch { return null; }
}

export function storeSession(token: string, admin: ApiRecord, persistent = true) {
  if (typeof window === "undefined") return;
  [localStorage, sessionStorage].forEach((store) => { store.removeItem(sessionKeys.token); store.removeItem(sessionKeys.admin); });
  const store = persistent ? localStorage : sessionStorage;
  store.setItem(sessionKeys.token, token);
  store.setItem(sessionKeys.admin, JSON.stringify(admin));
}

export function clearStoredSession() {
  if (typeof window === "undefined") return;
  [localStorage, sessionStorage].forEach((store) => { store.removeItem(sessionKeys.token); store.removeItem(sessionKeys.admin); });
}
