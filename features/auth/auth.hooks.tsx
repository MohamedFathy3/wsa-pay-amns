"use client";

import { useQueryClient } from "@tanstack/react-query";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { z } from "zod";
import { UNAUTHORIZED_EVENT } from "@/shared/api/http-client";
import { sessionStore } from "@/shared/api/session-store";
import type { LoginForm } from "./auth.dto";
import { adminIdentityModel } from "./auth.model";
import { authService } from "./auth.service";

type Admin = z.output<typeof adminIdentityModel>;
type Session =
  | { status: "loading"; admin: null }
  | { status: "guest"; admin: null }
  | { status: "signed-in"; admin: Admin };

type AuthContextValue = Session & {
  login: (values: LoginForm) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const client = useQueryClient();
  const [session, setSession] = useState<Session>({
    status: "loading",
    admin: null,
  });

  const end = useCallback(() => {
    sessionStore.clear();
    client.clear();
    setSession({ status: "guest", admin: null });
  }, [client]);

  useEffect(() => {
    window.addEventListener(UNAUTHORIZED_EVENT, end);
    if (!sessionStore.token) {
      setSession({ status: "guest", admin: null });
    } else {
      // Open immediately with the saved identity, then confirm it. A rejected
      // token ends the session through UNAUTHORIZED_EVENT.
      const saved = adminIdentityModel.safeParse(sessionStore.admin ?? {});
      if (saved.success) setSession({ status: "signed-in", admin: saved.data });
      const token = sessionStore.token;
      authService
        .current()
        .then(admin => {
          if (sessionStore.token !== token) return;
          sessionStore.updateAdmin(admin);
          setSession({ status: "signed-in", admin });
        })
        .catch(() => undefined);
    }
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, end);
  }, [end]);

  const login = useCallback(
    async (values: LoginForm) => {
      const { token, admin } = await authService.login(values);
      client.clear();
      sessionStore.save(token, admin, values.remember);
      setSession({ status: "signed-in", admin });
    },
    [client]
  );

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } catch {
      // The local session ends even when the server cannot be reached.
    } finally {
      end();
    }
  }, [end]);

  const value = useMemo(
    () => ({ ...session, login, logout }),
    [session, login, logout]
  );
  return <AuthContext value={value}>{children}</AuthContext>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}
