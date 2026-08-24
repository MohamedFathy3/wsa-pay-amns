/* Member feature contracts: shared UI state and supported wallet metadata. */
export type DetailTab = "overview" | "history" | "subaccounts" | "banking";
export type HistoryFilters = { currency: string; from: string; to: string };
export const currencies = ["USD", "EUR", "GBP"] as const;
export const statusOptions = ["pending", "approved", "suspended", "deactivate"] as const;

const currencyVisuals: Record<string, { label: string; symbol: string; image: string }> = {
  USD: { label: "US Dollar", symbol: "$", image: "/manus-storage/wsa-wallet-usd_76021809.png" },
  EUR: { label: "Euro", symbol: "€", image: "/manus-storage/wsa-wallet-eur_d4643c44.png" },
  GBP: { label: "Pound Sterling", symbol: "£", image: "/manus-storage/wsa-wallet-gbp_4bc7be02.png" },
};

export function currencyVisual(value: unknown) { const code = String(value ?? "USD").toUpperCase(); return currencyVisuals[code] ?? { label: `${code} wallet`, symbol: code.slice(0, 1), image: "" }; }
