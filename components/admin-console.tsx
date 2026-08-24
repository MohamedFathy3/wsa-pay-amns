"use client";

/* Ledger Atelier: a persistent, editorial financial workstation for real Laravel records, clear decisions, and separated currencies. */
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity, ArrowDownLeft, ArrowRight, ArrowUpRight, BadgeDollarSign, Banknote, Bell, Building2, Check, ChevronDown,
  ChevronLeft, ChevronRight, CircleHelp, ClipboardCheck, FileBarChart2, FileClock, Globe2, LayoutDashboard,
  Landmark, LoaderCircle, LogOut, Menu, MoreHorizontal, Plus, ReceiptText, RefreshCw, Search, Settings2,
  ShieldCheck, SlidersHorizontal, UserPlus, Users, WalletCards, X,
} from "lucide-react";
import { usePathname, useRouter, useParams } from "next/navigation";
import { api, type ApiRecord } from "@/lib/api";
import { asRecord, formatDate, formatMoney, getAmount, getCurrency, numberValue, rowLabel, statusClass, unwrapMeta, unwrapRows } from "@/lib/format";
import { useAuth } from "@/components/auth-provider";
import { SystemBanksWorkspace } from "@/components/system-bank-workspace";
import { UserCreateForm } from "@/components/user-create-form";
import { toast } from "sonner";

type NavItem = { key: string; label: string; icon: React.ElementType; group?: string };
type ModuleDefinition = { title: string; description: string; index?: string; base?: string; type?: string; creatable?: boolean; editable?: boolean; deletable?: boolean; restorable?: boolean; approve?: boolean; toggleActive?: boolean; fields?: string[] };

const navItems: NavItem[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "transactions", label: "Transactions", icon: ReceiptText, group: "Financial operations" },
  { key: "deposits", label: "Deposits", icon: ArrowDownLeft }, { key: "withdrawals", label: "Withdrawals", icon: ArrowUpRight },
  { key: "payments", label: "Payments", icon: BadgeDollarSign }, { key: "transfers", label: "Transfers", icon: Activity },
  { key: "wallet-funding", label: "Wallet funding", icon: WalletCards }, { key: "balances", label: "Balances", icon: Banknote }, { key: "fees", label: "Fees", icon: ReceiptText },
  { key: "users", label: "Users", icon: Users, group: "Users & accounts" }, { key: "subaccounts", label: "Subaccounts", icon: Building2 }, { key: "kyc", label: "KYC / Verification", icon: ShieldCheck },
  { key: "countries", label: "Countries", icon: Globe2, group: "Network" }, { key: "banks", label: "Banks", icon: Landmark }, { key: "bank-accounts", label: "Bank accounts", icon: Landmark }, { key: "currencies", label: "Currencies", icon: Banknote },
  { key: "reports", label: "Reports", icon: FileBarChart2, group: "Reports" }, { key: "admins", label: "Admin users", icon: Users, group: "Administration" }, { key: "roles", label: "Roles & permissions", icon: ClipboardCheck }, { key: "settings", label: "Settings", icon: Settings2 },
];

const moduleDefinitions: Record<string, ModuleDefinition> = {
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

function displayCell(value: unknown, key: string): React.ReactNode {
  if (value === null || value === undefined || value === "") return "—";
  if (key === "flag" && typeof value === "string") return <span className="country-flag-cell"><img src={value} alt="" /> Country flag</span>;
  if (key.toLowerCase().includes("date") || key === "created_at" || key === "updated_at") return formatDate(value);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (typeof value === "object") return "View data";
  return String(value);
}

function PageHeader({ title, description, actions }: { title: string; description: string; actions?: React.ReactNode }) {
  return <div className="page-header"><div><p className="section-kicker">WSA PAY ADMIN</p><h1>{title}</h1><p>{description}</p></div>{actions && <div className="page-actions">{actions}</div>}</div>;
}

function LoadState({ error, empty, loading }: { error?: string; empty?: boolean; loading?: boolean }) {
  if (loading) return <div className="state-card"><LoaderCircle className="spin" size={22} /><span>Loading the latest platform records…</span></div>;
  if (error) return <div className="state-card state-error"><X size={22} /><span>{error}</span></div>;
  if (empty) return <div className="state-card"><img src="/manus-storage/wsa-pay-empty-state_57c0362c.png" alt="" /><span>No real records were returned for this view.</span></div>;
  return null;
}

function CompactStatus({ value }: { value: unknown }) { return <span className={`status-pill ${statusClass(value)}`}>{String(value ?? "Unknown")}</span>; }

function Sidebar({ mobile, close }: { mobile?: boolean; close?: () => void }) {
  const router = useRouter(); const pathname = usePathname(); const { admin, logout } = useAuth();
  let lastGroup = "";
  return <aside className={`sidebar ${mobile ? "sidebar-mobile" : ""}`}>
    <div className="sidebar-top">
      <button className="brand-lockup" onClick={() => { router.push("/admin/dashboard"); close?.(); }} aria-label="Go to dashboard"><span className="brand-knot" aria-hidden="true"><i /><i /><i /></span><span>WSA <b>PAY</b></span></button>
      {mobile && <button className="icon-button sidebar-close" onClick={close} aria-label="Close menu"><X size={19} /></button>}
    </div>
    <nav className="side-nav" aria-label="Main navigation">
      {navItems.map((item) => {
        const showGroup = item.group && item.group !== lastGroup; if (showGroup) lastGroup = item.group!;
        const href = item.key === "dashboard" ? "/admin/dashboard" : `/admin/${item.key}`;
        const active = pathname === href; const Icon = item.icon;
        return <div key={item.key}>{showGroup && <p className="nav-group">{item.group}</p>}<button className={`nav-item ${active ? "nav-item-active" : ""}`} onClick={() => { router.push(href); close?.(); }}><Icon size={17} /><span>{item.label}</span>{item.key === "withdrawals" && <i className="nav-alert" />}</button></div>;
      })}
    </nav>
    <div className="sidebar-bottom"><div className="admin-preview"><span>{String(admin?.name ?? "A").slice(0, 1).toUpperCase()}</span><div><b>{String(admin?.name ?? "Administrator")}</b><small>{admin?.superAdmin ? "Super administrator" : "WSA Finance Administrator"}</small></div><ChevronDown size={15} /></div><button className="side-logout" onClick={async () => { await logout(); router.replace("/login"); }}><LogOut size={16} /> Sign out</button></div>
  </aside>;
}

export function AdminConsole({ children }: { children: React.ReactNode }) {
  const router = useRouter(); const { loading, admin } = useAuth(); const [open, setOpen] = useState(false);
  useEffect(() => { if (!loading && !sessionStorage.getItem("wsa_pay_admin_token") && !localStorage.getItem("wsa_pay_admin_token")) router.replace("/login"); }, [loading, router]);
  if (loading) return <div className="boot-state"><LoaderCircle className="spin" size={24} /> Establishing secure session…</div>;
  return <div className="app-frame"><Sidebar /><div className="workspace"><header className="topbar"><button className="icon-button mobile-menu" onClick={() => setOpen(true)} aria-label="Open navigation"><Menu size={21} /></button><div className="global-search"><Search size={17} /><input placeholder="Search members, transactions or records" aria-label="Global search" /></div><div className="top-actions"><button className="top-icon" aria-label="Help"><CircleHelp size={19} /></button><button className="top-icon notification" aria-label="Notifications"><Bell size={19} /><i /></button><button className="profile-button" onClick={() => router.push("/admin/admins")}><span>{String(admin?.name ?? "A").slice(0, 1).toUpperCase()}</span><div><b>{String(admin?.name ?? "Administrator")}</b><small>Administration</small></div><ChevronDown size={15} /></button></div></header><main className="page-content">{children}</main></div>{open && <div className="mobile-overlay" onMouseDown={() => setOpen(false)}><div onMouseDown={(event) => event.stopPropagation()}><Sidebar mobile close={() => setOpen(false)} /></div></div>}</div>;
}

export function Dashboard() {
  const { loading: authLoading } = useAuth();
  const [wallets, setWallets] = useState<ApiRecord[]>([]); const [transactions, setTransactions] = useState<ApiRecord[]>([]); const [members, setMembers] = useState<ApiRecord[]>([]); const [statuses, setStatuses] = useState<ApiRecord[]>([]);
  const [loading, setLoading] = useState(true); const [error, setError] = useState(""); const [currency, setCurrency] = useState("USD");
  const load = useCallback(async () => { setLoading(true); setError(""); const body = { filters: {}, orderBy: "id", orderByDirection: "desc", perPage: 100, paginate: 1, deleted: false };
    const results = await Promise.allSettled([api.index("/api/wallets/index", body), api.index("/api/transactions/index", body), api.index("/api/members/index", body), api.index("/api/users/statuses", body)]);
    if (!results.some((item) => item.status === "fulfilled")) setError("The connected API did not return dashboard data. Check the API origin and administrator permission.");
    setWallets(results[0].status === "fulfilled" ? unwrapRows(results[0].value) : []); setTransactions(results[1].status === "fulfilled" ? unwrapRows(results[1].value) : []); setMembers(results[2].status === "fulfilled" ? unwrapRows(results[2].value) : []); setStatuses(results[3].status === "fulfilled" ? unwrapRows(results[3].value) : []); setLoading(false);
  }, []);
  useEffect(() => { if (!authLoading) load(); }, [authLoading, load]);

  const currencyTotals = useMemo(() => ["USD", "EUR", "GBP"].map((code) => ({ code, value: wallets.filter((row) => getCurrency(row) === code).reduce((sum, row) => sum + getAmount(row), 0) })), [wallets]);
  const selectedTransactions = useMemo(() => transactions.filter((row) => getCurrency(row) === currency), [transactions, currency]);
  const inflow = selectedTransactions.filter((row) => ["add", "deposit", "credit"].some((type) => String(row.type ?? "").toLowerCase().includes(type))).reduce((sum, row) => sum + getAmount(row), 0);
  const outflow = selectedTransactions.filter((row) => ["withdraw", "payment", "transfer", "debit"].some((type) => String(row.type ?? "").toLowerCase().includes(type))).reduce((sum, row) => sum + getAmount(row), 0);
  const attention = transactions.filter((row) => ["pending", "processing", "failed", "rejected"].some((status) => String(row.status ?? row.type ?? "").toLowerCase().includes(status))).slice(0, 5);
  const timeline = useMemo(() => { const buckets = new Map<string, number>(); transactions.forEach((row) => { const raw = row.created_at ?? row.createdAt ?? row.date; const label = raw ? new Date(String(raw)).toLocaleDateString("en-GB", { day: "2-digit", month: "short" }) : "Unknown"; buckets.set(label, (buckets.get(label) ?? 0) + 1); }); return [...buckets.entries()].slice(-7); }, [transactions]);
  const maxTimeline = Math.max(1, ...timeline.map(([, total]) => total));

  return <>
    <PageHeader title="Today’s financial ledger" description="A real-time operational view of WSA PAY records. Currency balances are always kept separate." actions={<><button className="quiet-action" onClick={load}><RefreshCw size={16} /> Refresh</button><button className="primary-action" onClick={() => document.getElementById("attention")?.scrollIntoView({ behavior: "smooth" })}>Review exceptions <ArrowRight size={17} /></button></>} />
    <LoadState loading={loading} error={error} />
    {!loading && !error && <>
      <section className="currency-ribbon" aria-label="Currency balances"><div className="ribbon-intro"><span className="stamp"><WalletCards size={17} /></span><div><b>Wallet position</b><small>By supported currency</small></div></div>{currencyTotals.map((item) => <button key={item.code} className={`currency-total ${currency === item.code ? "currency-total-active" : ""}`} onClick={() => setCurrency(item.code)}><small>{item.code}</small><strong>{formatMoney(item.value, item.code)}</strong><span>{wallets.filter((row) => getCurrency(row) === item.code).length} wallet records</span></button>)}<div className="ribbon-end"><Globe2 size={19} /><span>Global network<br /><b>{members.length} members loaded</b></span></div></section>
      <section className="overview-grid"><article className="ledger-panel main-overview"><div className="panel-heading"><div><p className="section-kicker">FLOW SUMMARY · {currency}</p><h2>Money in, money out</h2></div><span className="date-tag">Live API data</span></div><div className="flow-figures"><div><small>Money in</small><strong>{formatMoney(inflow, currency)}</strong><span className="positive"><ArrowDownLeft size={14} /> Credits & deposits</span></div><div><small>Money out</small><strong>{formatMoney(outflow, currency)}</strong><span className="negative"><ArrowUpRight size={14} /> Withdrawals & payments</span></div><div className="net-figure"><small>Net flow</small><strong>{formatMoney(inflow - outflow, currency)}</strong></div></div><div className="flow-bars"><div className="flow-bar flow-in" style={{ width: `${Math.max(8, inflow ? (inflow / Math.max(inflow, outflow)) * 100 : 8)}%` }} /><div className="flow-bar flow-out" style={{ width: `${Math.max(8, outflow ? (outflow / Math.max(inflow, outflow)) * 100 : 8)}%` }} /></div><p className="currency-disclaimer">Comparison is limited to <b>{currency}</b>; WSA PAY does not aggregate currencies without conversion.</p></article>
        <article className="ledger-panel visual-overview"><img src="/manus-storage/wsa-pay-network-ornament_39b93714.png" alt="Abstract global WSA PAY network" /><div><p className="section-kicker">OPERATIONAL SIGNAL</p><h2>{attention.length} records need attention</h2><button className="inline-action" onClick={() => document.getElementById("attention")?.scrollIntoView({ behavior: "smooth" })}>Open review queue <ArrowRight size={15} /></button></div></article>
      </section>
      <section className="dashboard-row"><article className="ledger-panel timeline-panel"><div className="panel-heading"><div><p className="section-kicker">TRANSACTION VOLUME</p><h2>Activity cadence</h2></div><span className="muted-label">Record count</span></div>{timeline.length ? <div className="timeline">{timeline.map(([label, count]) => <div className="timeline-column" key={label}><div className="timeline-value">{count}</div><div className="timeline-bar"><i style={{ height: `${Math.max(9, (count / maxTimeline) * 100)}%` }} /></div><small>{label}</small></div>)}</div> : <LoadState empty />}</article><article className="ledger-panel metric-panel"><p className="section-kicker">PLATFORM PULSE</p><div className="metric-stack"><div><span><Users size={17} /> Members</span><strong>{members.length}</strong></div><div><span><ClipboardCheck size={17} /> Status records</span><strong>{statuses.length}</strong></div><div><span><FileClock size={17} /> Transactions</span><strong>{transactions.length}</strong></div></div></article></section>
      <section className="ledger-panel attention-panel" id="attention"><div className="panel-heading"><div><p className="section-kicker">DECISION QUEUE</p><h2>Transactions requiring attention</h2></div><button className="quiet-action" onClick={() => window.location.assign("/admin/transactions")}>All transactions <ChevronRight size={16} /></button></div>{attention.length ? <div className="attention-list">{attention.map((row, index) => <div className="attention-row" key={String(row.id ?? index)}><span className="attention-icon"><ReceiptText size={17} /></span><div className="attention-name"><b>{rowLabel(row)}</b><small>{String(row.description ?? row.type ?? "Transaction")} · {formatDate(row.created_at ?? row.createdAt ?? row.date)}</small></div><strong>{formatMoney(getAmount(row), getCurrency(row))}</strong><CompactStatus value={row.status ?? row.type} /><button className="tiny-action" onClick={() => window.location.assign("/admin/transactions")}>Review</button></div>)}</div> : <LoadState empty />}</section>
      <section className="ledger-panel table-panel"><div className="panel-heading"><div><p className="section-kicker">LATEST ENTRIES</p><h2>Recent transaction ledger</h2></div><button className="quiet-action" onClick={() => window.location.assign("/admin/transactions")}>View all <ChevronRight size={16} /></button></div><TransactionTable rows={transactions.slice(0, 8)} /></section>
    </>}
  </>;
}

function TransactionTable({ rows }: { rows: ApiRecord[] }) { if (!rows.length) return <LoadState empty />; return <div className="table-scroll"><table><thead><tr><th>Transaction</th><th>Party</th><th>Type</th><th>Amount</th><th>Status</th><th>Recorded</th></tr></thead><tbody>{rows.map((row, index) => <tr key={String(row.id ?? index)}><td><b>#{String(row.id ?? "—")}</b></td><td>{rowLabel(row)}</td><td><span className="type-label">{String(row.type ?? "Transaction")}</span></td><td className="money-cell">{formatMoney(getAmount(row), getCurrency(row))}</td><td><CompactStatus value={row.status ?? row.type} /></td><td>{formatDate(row.created_at ?? row.createdAt ?? row.date)}</td></tr>)}</tbody></table></div>; }

export function ModulePage() {
  const router = useRouter(); const params = useParams<{ module: string }>(); const key = params.module ?? ""; const config = moduleDefinitions[key] ?? { title: "Module", description: "This admin route does not yet have a documented Laravel endpoint." };
  const [rows, setRows] = useState<ApiRecord[]>([]); const [meta, setMeta] = useState<ApiRecord>({}); const [loading, setLoading] = useState(Boolean(config.index)); const [error, setError] = useState(""); const [search, setSearch] = useState(""); const [page, setPage] = useState(1); const [modal, setModal] = useState<"create" | "edit" | null>(null); const [userCreateOpen, setUserCreateOpen] = useState(false); const [editing, setEditing] = useState<ApiRecord | null>(null); const [saving, setSaving] = useState(false);
  const load = useCallback(async (targetPage = page) => { if (!config.index) return; setLoading(true); setError(""); try { const filters: ApiRecord = {}; if (search) filters.search = search; if (config.type) filters.type = config.type; const response = await api.index(config.index, { filters, orderBy: "id", orderByDirection: "desc", perPage: 12, paginate: 1, deleted: false }, targetPage); setRows(unwrapRows(response)); setMeta(unwrapMeta(response)); setPage(targetPage); } catch (reason) { setError(reason instanceof Error ? reason.message : "Unable to load records."); } finally { setLoading(false); } }, [config.index, config.type, page, search]);
  useEffect(() => { setRows([]); setPage(1); if (config.index) load(1); }, [key]);
  const columns = useMemo(() => { const priority = ["id", "name", "display_name", "email", "currency", "amount", "balance", "type", "status", "active", "created_at", "createdAt"]; const keys = new Set<string>(); rows.forEach((row) => Object.keys(row).forEach((field) => { if (!field.toLowerCase().includes("password") && !field.toLowerCase().includes("token") && !field.toLowerCase().includes("permission")) keys.add(field); })); return priority.filter((field) => keys.has(field)).concat([...keys].filter((field) => !priority.includes(field)).slice(0, 6)).slice(0, 7); }, [rows]);
  async function mutate(action: "delete" | "restore" | "force" | "approve" | "toggle", row: ApiRecord) { const id = row.id; if (!id) return; const labels = { delete: "delete", restore: "restore", force: "permanently delete", approve: "approve", toggle: "change the active state of" }; setSaving(true); try { if (action === "approve") await api.post(`/api/admin/wallet-transactions/${id}/approve`); if (action === "toggle") await api.put(key === "countries" ? `/api/country/${id}/active` : `/api/setting/${id}/active`, { active: !Boolean(row.active) }); if (action === "delete") await api.delete(`${config.base}/delete`, { ids: [id] }); if (action === "restore") await api.post(`${config.base}/restore`, { ids: [id] }); if (action === "force") await api.delete(`${config.base}/forceDelete`, { ids: [id] }); toast.success("Operation confirmed", { description: `The API completed: ${labels[action]} this record.` }); await load(); } catch (reason) { toast.error("Operation was not completed", { description: reason instanceof Error ? reason.message : "The API rejected this action." }); } finally { setSaving(false); } }
  function openEdit(row: ApiRecord) { setEditing(row); setModal("edit"); }
  async function saveForm(values: ApiRecord) { if (!config.base) return; setSaving(true); try { const cleaned = Object.fromEntries(Object.entries(values).filter(([name, value]) => !(name === "password" && !value) && value !== undefined)); if (key === "roles" && typeof cleaned.permissions === "string") cleaned.permissions = cleaned.permissions.split(",").map((item) => item.trim()).filter(Boolean); if (key === "settings" && cleaned.image instanceof File) { const form = new FormData(); Object.entries(cleaned).forEach(([name, value]) => { if (value instanceof File || typeof value === "string") form.set(name, value); }); modal === "edit" && editing?.id ? await api.patch(`${config.base}/${editing.id}`, form) : await api.post(config.base, form); } else if (modal === "edit" && editing?.id) { await api.patch(`${config.base}/${editing.id}`, cleaned); } else { await api.post(config.base, cleaned); } setModal(null); setEditing(null); toast.success("Record saved", { description: "The API confirmed the changes." }); await load(1); } catch (reason) { toast.error("Record was not saved", { description: reason instanceof Error ? reason.message : "The API rejected the submitted data." }); } finally { setSaving(false); } }
  const lastPage = Math.max(1, numberValue(meta.last_page));
  return <><PageHeader title={config.title} description={config.description} actions={<>{config.index && <button className="quiet-action" onClick={() => load(1)} disabled={loading}><RefreshCw size={16} /> Refresh</button>}{key === "users" && <button className="primary-action" onClick={() => setUserCreateOpen(true)}><UserPlus size={17} /> Create user</button>}{config.creatable && <button className="primary-action" onClick={() => { setEditing(null); setModal("create"); }}><Plus size={17} /> Add record</button>}</>} />
    {key === "banks" ? <SystemBanksWorkspace /> : key === "roles" ? <PermissionsPlaceholder /> : !config.index ? <div className="unsupported-panel"><span className="stamp"><FileClock size={19} /></span><h2>No confirmed API contract</h2><p>This navigation item is ready for its API endpoint, but the Postman collection supplied for this project does not document an endpoint for it. No records are fabricated in this interface.</p></div> : <section className="ledger-panel table-panel module-panel"><div className="table-toolbar"><div className="toolbar-search"><Search size={17} /><input value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") load(1); }} placeholder="Search API records" /></div><button className="quiet-action" onClick={() => load(1)}><SlidersHorizontal size={16} /> Apply filters</button></div><LoadState loading={loading} error={error} empty={!loading && !error && !rows.length} />{!loading && !error && rows.length > 0 && <><div className="table-scroll"><table><thead><tr>{columns.map((column) => <th key={column}>{column.replaceAll("_", " ")}</th>)}<th aria-label="Actions" /></tr></thead><tbody>{rows.map((row, index) => <tr key={String(row.id ?? index)}>{columns.map((column) => <td key={column}>{["amount", "balance"].includes(column) ? <span className="money-cell">{formatMoney(row[column], getCurrency(row))}</span> : ["status", "active"].includes(column) ? <CompactStatus value={column === "active" ? (Boolean(row[column]) ? "Active" : "Inactive") : row[column]} /> : displayCell(row[column], column)}</td>)}<td><div className="row-actions">{key === "users" && Boolean(row.id) && <button className="small-icon" onClick={() => router.push(`/admin/users/${String(row.id)}`)} title="Open member dossier"><ArrowRight size={15} /></button>}{config.editable && <button className="small-icon" onClick={() => openEdit(row)} title="Edit"><Settings2 size={15} /></button>}{config.toggleActive && <button className="small-icon" onClick={() => mutate("toggle", row)} title="Toggle active"><Activity size={15} /></button>}{config.approve && <button className="small-icon success-icon" onClick={() => mutate("approve", row)} title="Approve"><Check size={15} /></button>}{config.deletable && <button className="small-icon danger-icon" onClick={() => mutate("delete", row)} title="Delete"><X size={15} /></button>}{config.restorable && <button className="small-icon" onClick={() => mutate("restore", row)} title="Restore"><RefreshCw size={15} /></button>}{config.restorable && <button className="small-icon danger-icon" onClick={() => mutate("force", row)} title="Force delete"><MoreHorizontal size={15} /></button>}</div></td></tr>)}</tbody></table></div><div className="table-footer"><span>{numberValue(meta.total) || rows.length} records returned</span><div><button className="small-icon" disabled={page <= 1} onClick={() => load(page - 1)}><ChevronLeft size={16} /></button><span>Page {page} of {lastPage}</span><button className="small-icon" disabled={page >= lastPage} onClick={() => load(page + 1)}><ChevronRight size={16} /></button></div></div></>}</section>}{modal && <RecordForm mode={modal} initial={editing} fields={config.fields ?? []} saving={saving} onClose={() => { setModal(null); setEditing(null); }} onSave={saveForm} />}{userCreateOpen && <UserCreateForm onClose={() => setUserCreateOpen(false)} onCreated={async () => { await load(1); }} />}</>;
}

function PermissionsPlaceholder() {
  return <section className="permissions-board"><article className="ledger-panel permissions-intro"><span className="stamp"><ShieldCheck size={19} /></span><div><p className="section-kicker">READY FOR INTEGRATION</p><h2>Roles & permissions workspace</h2><p>The visual vocabulary, information architecture, and access categories are ready. The module is intentionally not writable until the permissions API contract is provided.</p></div></article><div className="permissions-grid">{[["Financial controls", "Wallet adjustments, withdrawals, transfers, and approvals"], ["Member access", "Member profile, status, sub accounts, and bank accounts"], ["Administration", "Administrators, audit activity, roles, and system settings"]].map(([title, copy]) => <article key={title} className="ledger-panel permission-card"><p className="section-kicker">FUTURE SCOPE</p><h3>{title}</h3><p>{copy}</p><span>Awaiting API mapping</span></article>)}</div></section>;
}

function RecordForm({ mode, initial, fields, saving, onClose, onSave }: { mode: "create" | "edit"; initial: ApiRecord | null; fields: string[]; saving: boolean; onClose: () => void; onSave: (values: ApiRecord) => Promise<void> }) {
  const [values, setValues] = useState<ApiRecord>(() => Object.fromEntries(fields.map((field) => [field, field === "permissions" && Array.isArray(initial?.[field]) ? (initial?.[field] as unknown[]).join(", ") : initial?.[field] ?? (field === "active" ? true : "")]))) ;
  function update(field: string, value: unknown) { setValues((current) => ({ ...current, [field]: value })); }
  return <div className="modal-backdrop" role="presentation"><form className="record-modal" onSubmit={(event) => { event.preventDefault(); onSave(values); }}><div className="modal-header"><div><p className="section-kicker">ADMINERATION</p><h2>{mode === "create" ? "Add record" : "Update record"}</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={18} /></button></div><div className="form-grid">{fields.map((field) => <label key={field} className="field-label modal-field">{field.replaceAll("_", " ")}{field === "active" || field === "super_admin" ? <select value={String(values[field])} onChange={(event) => update(field, event.target.value === "true")}><option value="true">Yes</option><option value="false">No</option></select> : field === "image" ? <input type="file" accept="image/*" onChange={(event) => update(field, event.target.files?.[0])} /> : field === "permissions" ? <textarea value={String(values[field] ?? "")} onChange={(event) => update(field, event.target.value)} placeholder="permission.one, permission.two" /> : <input type={field === "password" ? "password" : field === "email" ? "email" : "text"} value={String(values[field] ?? "")} onChange={(event) => update(field, event.target.value)} placeholder={field === "password" && mode === "edit" ? "Leave empty to keep current password" : `Enter ${field.replaceAll("_", " ")}`} />}</label>)}</div><div className="modal-footer"><button type="button" className="quiet-action" onClick={onClose}>Cancel</button><button type="submit" className="primary-action" disabled={saving}>{saving ? "Saving…" : mode === "create" ? "Create record" : "Save changes"}</button></div></form></div>;
}
