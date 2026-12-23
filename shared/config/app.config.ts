/**
 * The single control file. Brand, colours, API, currencies, statuses, timings
 * and navigation all come from here; nothing else in the project hardcodes them.
 */
export const appConfig = {
  brand: {
    name: "LNF Pay",
    area: "Operations",
    workspace: "Administrator workspace",
    description: "LNF Pay financial operations for administrators.",
  },

  /**
   * Both colour modes. Injected as CSS variables in app/layout.tsx and exposed
   * to Tailwind in app/globals.css (bg-surface, text-ink, border-line...).
   */
  theme: {
    storageKey: "lnf_pay_theme",
    light: {
      navy: "#052a40",
      "navy-muted": "#b9cbd6",
      accent: "#19c5ab",
      canvas: "#f3f6f9",
      surface: "#ffffff",
      head: "#eef2f7",
      hover: "#f5fafa",
      track: "#edf5f5",
      line: "#dbe4ec",
      field: "#c5d3df",
      ink: "#0b2741",
      label: "#3d5469",
      muted: "#5a6f82",
      primary: "#00857a",
      "primary-hover": "#00756b",
      "primary-dark": "#00756b",
      "primary-soft": "#e6f5f1",
      success: "#0b6b3a",
      "success-soft": "#e4f5ea",
      warning: "#80560a",
      "warning-soft": "#fdf3dc",
      danger: "#b42318",
      "danger-soft": "#fdeceb",
      "neutral-soft": "#edf1f5",
      info: "#eff8fb",
      "info-line": "#d3e6ee",
      chart: "#008f83",
    },
    dark: {
      navy: "#04202f",
      "navy-muted": "#a9bfcc",
      accent: "#19c5ab",
      canvas: "#071b28",
      surface: "#0e2a3c",
      head: "#13344a",
      hover: "#123247",
      track: "#16384d",
      line: "#1f4459",
      field: "#376077",
      ink: "#e8f1f6",
      label: "#c3d4de",
      muted: "#9ab1bf",
      primary: "#00857a",
      "primary-hover": "#009b8e",
      "primary-dark": "#4fd6c4",
      "primary-soft": "#113f48",
      success: "#7fe0a8",
      "success-soft": "#12402f",
      warning: "#f3cc7a",
      "warning-soft": "#43361a",
      danger: "#ff9d94",
      "danger-soft": "#472427",
      "neutral-soft": "#1a3b50",
      info: "#11364a",
      "info-line": "#24516a",
      chart: "#1fae9d",
    },
  },

  api: {
    baseUrl: (
      process.env.NEXT_PUBLIC_API_BASE_URL || "https://apipay.wsa-elite.com"
    ).replace(/\/$/, ""),
    pageSize: 12,
    /** Overview and reconciliation read every page, up to this many records. */
    bulkPageSize: 100,
    maxBulkPages: 20,
  },

  /** Same keys as the previous dashboard, so open sessions stay signed in. */
  session: { tokenKey: "wsa_pay_admin_token", adminKey: "wsa_pay_admin" },

  cache: { staleMs: 30_000, keepMs: 5 * 60_000, searchDelayMs: 350 },

  /** Every currency the API accepts; a wallet can exist in any of them. */
  currencies: ["USD", "EUR", "GBP", "AED", "SAR", "EGP"],
  /** Always offered on the member page, even before a wallet is opened. */
  mainCurrencies: ["USD", "EUR", "GBP"],
  memberStatuses: ["pending", "approved", "suspended", "deactivate"],

  routes: {
    login: "/login",
    home: "/admin/dashboard",
    members: "/admin/members",
    member: (id: string) => `/admin/members/${encodeURIComponent(id)}`,
    transactions: "/admin/transactions",
    reconciliation: "/admin/reconciliation",
    networks: "/admin/networks",
  },

  /** Add a page to the menu by adding one line here. Icons: shared/layout/nav-icons.ts */
  navigation: [
    {
      title: "Workspace",
      items: [
        { label: "Overview", href: "/admin/dashboard", icon: "overview" },
        { label: "Members", href: "/admin/members", icon: "members" },
        { label: "Networks", href: "/admin/networks", icon: "networks" },
        {
          label: "Transaction ledger",
          href: "/admin/transactions",
          icon: "ledger",
        },
        {
          label: "Bank reconciliation",
          href: "/admin/reconciliation",
          icon: "bank",
        },
        {
          label: "Bank instructions",
          href: "/admin/bank-accounts",
          icon: "instructions",
        },
        { label: "Admin access", href: "/admin/admins", icon: "access" },
        { label: "Audit log", href: "/admin/audit", icon: "audit" },
      ],
    },
    {
      title: "System",
      items: [
        { label: "Countries", href: "/admin/countries", icon: "countries" },
        { label: "Currencies", href: "/admin/currencies", icon: "currencies" },
      ],
    },
  ],
} as const;

export type ThemeMode = "light" | "dark";
export type Currency = (typeof appConfig.currencies)[number];
export type MemberStatus = (typeof appConfig.memberStatuses)[number];
export type IconName =
  (typeof appConfig.navigation)[number]["items"][number]["icon"];
