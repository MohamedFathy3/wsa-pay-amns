/* Member navigation widget: feature sections stay decoupled from the page data coordinator. */
import { FileClock, Landmark, UserPlus, WalletCards } from "lucide-react";
import type { DetailTab } from "./member-types";

export function MemberTabs({ active, onChange }: { active: DetailTab; onChange: (tab: DetailTab) => void }) { return <nav className="detail-tabs" aria-label="Member record sections">{([ ["overview", "Wallets & activity", WalletCards], ["history", "Wallet history", FileClock], ["subaccounts", "Sub accounts", UserPlus], ["banking", "Banking", Landmark] ] as const).map(([key, label, Icon]) => <button key={key} className={active === key ? "detail-tab detail-tab-active" : "detail-tab"} onClick={() => onChange(key)}><Icon size={16} />{label}</button>)}</nav>; }
