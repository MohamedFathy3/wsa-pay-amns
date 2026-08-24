/* Dashboard attention queue: routing and exception review list. */
import { ChevronRight, ReceiptText } from "lucide-react";
import type { ApiRecord } from "@/lib/api/types";
import { formatDate, formatMoney, getAmount, getCurrency, rowLabel } from "@/lib/format";
import { CompactStatus, LoadState } from "@/components/admin/ui";

export function AttentionQueue({ rows }: { rows: ApiRecord[] }) { return <section className="ledger-panel attention-panel" id="attention"><div className="panel-heading"><div><p className="section-kicker">DECISION QUEUE</p><h2>Transactions requiring attention</h2></div><a className="quiet-action" href="/admin/transactions">All transactions <ChevronRight size={16} /></a></div>{rows.length ? <div className="attention-list">{rows.map((row, index) => <div className="attention-row" key={String(row.id ?? index)}><span className="attention-icon"><ReceiptText size={17} /></span><div className="attention-name"><b>{rowLabel(row)}</b><small>{String(row.description ?? row.type ?? "Transaction")} · {formatDate(row.created_at ?? row.createdAt ?? row.date)}</small></div><strong>{formatMoney(getAmount(row), getCurrency(row))}</strong><CompactStatus value={row.status ?? row.type} /><a className="tiny-action" href="/admin/transactions">Review</a></div>)}</div> : <LoadState empty />}</section>; }
