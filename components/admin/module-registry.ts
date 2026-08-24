/* Admin registry: navigation and endpoint metadata are declarative, separate from page rendering. */
import type { ElementType } from "react";
import { Activity, ArrowDownLeft, ArrowUpRight, BadgeDollarSign, Banknote, Building2, ClipboardCheck, FileBarChart2, Globe2, Landmark, LayoutDashboard, ReceiptText, Settings2, ShieldCheck, Users, WalletCards } from "lucide-react";

export type NavItem = { key: string; label: string; icon: ElementType; group?: string };
export type ModuleDefinition = { title: string; description: string; index?: string; base?: string; type?: string; creatable?: boolean; editable?: boolean; deletable?: boolean; restorable?: boolean; approve?: boolean; toggleActive?: boolean; fields?: string[] };

export const navItems: NavItem[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "transactions", label: "Transactions", icon: ReceiptText, group: "Financial operations" },
  { key: "deposits", label: "Deposits", icon: ArrowDownLeft }, { key: "withdrawals", label: "Withdrawals", icon: ArrowUpRight },
  { key: "payments", label: "Payments", icon: BadgeDollarSign }, { key: "transfers", label: "Transfers", icon: Activity },
  { key: "wallet-funding", label: "Wallet funding", icon: WalletCards }, { key: "balances", label: "Balances", icon: Banknote }, { key: "fees", label: "Fees", icon: ReceiptText },
  { key: "users", label: "Users", icon: Users, group: "Users & accounts" }, { key: "subaccounts", label: "Subaccounts", icon: Building2 }, { key: "kyc", label: "KYC / Verification", icon: ShieldCheck },
  { key: "countries", label: "Countries", icon: Globe2, group: "Network" }, { key: "banks", label: "Banks", icon: Landmark }, { key: "bank-accounts", label: "Bank accounts", icon: Landmark }, { key: "currencies", label: "Currencies", icon: Banknote },
  { key: "reports", label: "Reports", icon: FileBarChart2, group: "Reports" }, { key: "admins", label: "Admin users", icon: Users, group: "Administration" }, { key: "roles", label: "Roles & permissions", icon: ClipboardCheck }, { key: "settings", label: "Settings", icon: Settings2 },
];

export const moduleDefinitions: Record<string, ModuleDefinition> = {
  transactions: { title: "Transactions", description: "Review platform movement using the confirmed transactions endpoint.", index: "/api/transactions/index" },
  deposits: { title: "Deposits", description: "Filtered transaction ledger for deposits received by the platform.", index: "/api/transactions/index", type: "deposit" },
  withdrawals: { title: "Withdrawals", description: "Filtered transaction ledger for withdrawal review and approval.", index: "/api/transactions/index", type: "withdraw", approve: true },
  payments: { title: "Payments", description: "Filtered records from the platform transaction ledger.", index: "/api/transactions/index", type: "payment" },
  transfers: { title: "Transfers", description: "Filtered records from the platform transaction ledger.", index: "/api/transactions/index", type: "transfer" },
  "wallet-funding": { title: "Wallet funding", description: "Wallet records from the confirmed Laravel wallet endpoint.", index: "/api/wallets/index" },
  balances: { title: "Balances", description: "Member wallet balances. Each currency is displayed independently.", index: "/api/wallets/index" },
  fees: { title: "Fees", description: "Transaction records can be filtered and exported through the Laravel API.", index: "/api/transactions/index" },
  users: { title: "Users", description: "WSA member accounts from the real member endpoint.", index: "/api/members/index" },
  subaccounts: { title: "Subaccounts", description: "Member account records; creation is available from the member detail workflow.", index: "/api/members/index" },
  kyc: { title: "KYC / Verification", description: "Member status reporting from the connected Laravel endpoint.", index: "/api/users/statuses" },
  countries: { title: "Countries", description: "Country records with the confirmed active-status control.", index: "/api/country/index", toggleActive: true },
  banks: { title: "Banks", description: "System-owned settlement accounts registered through the documented bank-account endpoint." },
  "bank-accounts": { title: "Bank accounts", description: "Create a member bank account from the member dossier, where the associated account holder is explicit." },
  currencies: { title: "Currencies", description: "WSA PAY operates USD, EUR and GBP wallets from the connected wallet endpoint.", index: "/api/wallets/index" },
  reports: { title: "Reports", description: "Use the verified transaction and wallet-history export endpoints from the associated record workflows.", index: "/api/transactions/index" },
  admins: { title: "Admin users", description: "Administrator records and roles, using the documented admin API.", index: "/api/admin/index", base: "/api/admin", creatable: true, editable: true, deletable: true, restorable: true, fields: ["name", "email", "password", "super_admin", "role_id"] },
  roles: { title: "Roles & permissions", description: "Permission APIs have not yet been supplied; the workspace is prepared for the future contract." },
  settings: { title: "Settings", description: "Platform settings, including the documented active control and media upload support.", index: "/api/setting/index", base: "/api/setting", creatable: true, editable: true, deletable: true, restorable: true, toggleActive: true, fields: ["key", "value", "active", "image"] },
};
