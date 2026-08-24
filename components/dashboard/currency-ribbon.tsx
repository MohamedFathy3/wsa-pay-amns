/* Dashboard currency ribbon: always separates currency positions instead of converting or summing them. */
import { Globe2, WalletCards } from "lucide-react";
import { formatMoney } from "@/lib/format";
import type { CurrencyTotal } from "./dashboard-types";

export function CurrencyRibbon({ totals, currency, memberCount, onCurrencyChange }: { totals: CurrencyTotal[]; currency: string; memberCount: number; onCurrencyChange: (currency: string) => void }) { return <section className="currency-ribbon" aria-label="Currency balances"><div className="ribbon-intro"><span className="stamp"><WalletCards size={17} /></span><div><b>Wallet position</b><small>By supported currency</small></div></div>{totals.map((item) => <button key={item.code} className={`currency-total ${currency === item.code ? "currency-total-active" : ""}`} onClick={() => onCurrencyChange(item.code)}><small>{item.code}</small><strong>{formatMoney(item.value, item.code)}</strong><span>{item.count} wallet records</span></button>)}<div className="ribbon-end"><Globe2 size={19} /><span>Global network<br /><b>{memberCount} members loaded</b></span></div></section>; }
