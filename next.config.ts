import type { NextConfig } from "next";

const ledgerAliases = ["deposits", "withdrawals", "payments", "transfers"];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Keeps bookmarks to the previous dashboard working.
  redirects: async () => [
    {
      source: "/admin/users/:id",
      destination: "/admin/members/:id",
      permanent: false,
    },
    { source: "/admin/users", destination: "/admin/members", permanent: false },
    {
      source: "/admin/settings",
      destination: "/admin/bank-accounts",
      permanent: false,
    },
    {
      source: "/admin/banks",
      destination: "/admin/bank-accounts",
      permanent: false,
    },
    ...ledgerAliases.map(name => ({
      source: `/admin/${name}`,
      destination: "/admin/transactions",
      permanent: false,
    })),
  ],
};

export default nextConfig;
