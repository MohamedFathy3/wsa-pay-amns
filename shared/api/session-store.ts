import { appConfig } from "@/shared/config/app.config";

const { tokenKey, adminKey } = appConfig.session;

/** Browser storage for the administrator session. */
class SessionStore {
  private get stores(): Storage[] {
    return typeof window === "undefined" ? [] : [localStorage, sessionStorage];
  }

  private read(key: string): string | null {
    for (const store of this.stores) {
      const value = store.getItem(key);
      if (value) return value;
    }
    return null;
  }

  get token() {
    return this.read(tokenKey);
  }

  get admin(): unknown {
    try {
      return JSON.parse(this.read(adminKey) ?? "null");
    } catch {
      return null;
    }
  }

  save(token: string, admin: unknown, remember: boolean) {
    this.clear();
    const store = remember ? localStorage : sessionStorage;
    store.setItem(tokenKey, token);
    store.setItem(adminKey, JSON.stringify(admin));
  }

  updateAdmin(admin: unknown) {
    const store = this.stores.find(item => item.getItem(tokenKey));
    store?.setItem(adminKey, JSON.stringify(admin));
  }

  clear() {
    for (const store of this.stores) {
      store.removeItem(tokenKey);
      store.removeItem(adminKey);
    }
  }
}

export const sessionStore = new SessionStore();
