"use client";

/* Ledger Atelier authentication: session handling is explicit, centralised, and never places credentials in source code. */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, clearStoredSession, getStoredAdmin, getStoredToken, storeSession, type ApiRecord } from "@/lib/api";

type AuthContextValue = {
  admin: ApiRecord | null;
  loading: boolean;
  login: (email: string, password: string, persistent: boolean) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [admin, setAdmin] = useState<ApiRecord | null>(null);
  const [loading, setLoading] = useState(true);

  const reset = useCallback(() => { clearStoredSession(); setAdmin(null); }, []);

  useEffect(() => {
    let active = true;
    async function restore() {
      if (!getStoredToken()) { if (active) setLoading(false); return; }
      const cached = getStoredAdmin();
      if (cached && active) setAdmin(cached);
      try {
        const response = await api.currentAdmin();
        const current = response.data;
        if (current && active) { setAdmin(current); storeSession(getStoredToken()!, current, Boolean(localStorage.getItem("wsa_pay_admin_token"))); }
      } catch { if (active) reset(); }
      finally { if (active) setLoading(false); }
    }
    restore();
    const onUnauthorized = () => { reset(); setLoading(false); };
    window.addEventListener("wsa-pay:unauthorized", onUnauthorized);
    return () => { active = false; window.removeEventListener("wsa-pay:unauthorized", onUnauthorized); };
  }, [reset]);

  const login = useCallback(async (email: string, password: string, persistent: boolean) => {
    const response = await api.login(email, password);
    if (!response.token || !response.data) throw new Error(response.message || "The server did not return a valid administrator session.");
    storeSession(response.token, response.data, persistent);
    setAdmin(response.data);
  }, []);

  const logout = useCallback(async () => {
    try { await api.logout(); } finally { reset(); }
  }, [reset]);

  const value = useMemo(() => ({ admin, loading, login, logout }), [admin, loading, login, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
