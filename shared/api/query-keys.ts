/** Cache keys in one place, so a mutation always refreshes the right screens. */
export const queryKeys = {
  members: ["members"],
  member: (id: string) => ["members", "detail", id],
  wallets: ["wallets"],
  transactions: ["transactions"],
  admins: ["admins"],
  roles: ["roles"],
  networks: ["networks"],
  currencyStatus: ["currency-status"],
  audit: ["audit"],
  bankAccounts: ["bank-accounts"],
  countries: ["countries"],
} as const;
