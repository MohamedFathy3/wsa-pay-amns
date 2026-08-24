/* Dashboard recent transactions: reusable read-only ledger table. */
import { ChevronRight } from "lucide-react";
import type { ApiRecord } from "@/lib/api/types";
import { formatDate, formatMoney, getAmount, getCurrency, rowLabel } from "@/lib/format";
import { CompactStatus, LoadState } from "@/components/admin/ui";

export function RecentTransactions({ rows }: { rows: ApiRecord[] }) { return <section className="ledger-panel table-panel"><div className="panel-heading"><div><p className="section-kicker">LATEST ENTRIES</p><h2>Recent transaction ledger</h2></div><a className="quiet-action" href="/admin/transactions">View all <ChevronRight size={16} /></a></div>{rows.length ? <div className="table-scroll"><table><thead><tr><th>Transaction</th><th>Party</th><th>Type</th><th>Amount</th><th>Status</th><th>Recorded</th></tr></thead><tbody>{rows.map((row, index) => <tr key={String(row.id ?? index)}><td><b>#{String(row.id ?? "—")}</b></td><td>{rowLabel(row)}</td><td><span className="type-label">{String(row.type ?? "Transaction")}</span></td><td className="money-cell">{formatMoney(getAmount(row), getCurrency(row))}</td><td><CompactStatus value={row.status ?? row.type} /></td><td>{formatDate(row.created_at ?? row.createdAt ?? row.date)}</td></tr>)}</tbody></table></div> : <LoadState empty />}</section>; }
