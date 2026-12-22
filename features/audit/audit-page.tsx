"use client";

import { useState } from "react";
import { formatDateTime } from "@/shared/lib/date";
import { Badge, type Tone } from "@/shared/ui/badge";
import { Card } from "@/shared/ui/card";
import { DataTable, TwoLines, type Column } from "@/shared/ui/data-table";
import { Field, Input, Select } from "@/shared/ui/field";
import { PageHeader } from "@/shared/ui/page-header";
import { Pagination } from "@/shared/ui/pagination";
import { useAuditLog } from "./audit.hooks";
import type { AuditEntry } from "./audit.model";
import type { AuditFilters } from "./audit.service";

const subjects = [
  ["", "Everything"],
  ["User", "Members"],
  ["WalletTransaction", "Ledger entries"],
  ["Wallet", "Wallets"],
  ["Admin", "Administrators"],
  ["Network", "Networks"],
  ["Setting", "Bank instructions"],
  ["BankAccount", "Member bank accounts"],
] as const;

const tones: Record<string, Tone> = {
  Created: "success",
  Updated: "warning",
  Deleted: "neutral",
};

const shorten = (value: string) =>
  value.length > 40 ? `${value.slice(0, 40)}…` : value || "—";

const columns: Column<AuditEntry>[] = [
  {
    header: "When / who",
    cell: row => (
      <TwoLines top={formatDateTime(row.createdAt)} bottom={row.actor} />
    ),
  },
  {
    header: "Action",
    cell: row => (
      <Badge tone={tones[row.action] ?? "neutral"}>{row.action}</Badge>
    ),
  },
  { header: "Record", cell: row => row.subject || "—" },
  {
    header: "Changes",
    cell: row =>
      row.changes.length ? (
        <ul className="space-y-1 text-[12px]">
          {row.changes.slice(0, 4).map(change => (
            <li key={change.field} className="break-words">
              <span className="font-bold">{change.field}</span>:{" "}
              {change.before !== "" && (
                <span className="text-muted line-through">
                  {shorten(change.before)}
                </span>
              )}{" "}
              {shorten(change.after)}
            </li>
          ))}
          {row.changes.length > 4 && (
            <li className="text-muted">
              +{row.changes.length - 4} more fields
            </li>
          )}
        </ul>
      ) : (
        <span className="text-muted">—</span>
      ),
  },
];

export function AuditPage() {
  const [filters, setFilters] = useState<AuditFilters>({
    subject_type: "",
    from: "",
    to: "",
  });
  const [page, setPage] = useState(1);
  const log = useAuditLog(filters, page);
  const set = (change: Partial<AuditFilters>) => {
    setFilters(current => ({ ...current, ...change }));
    setPage(1);
  };

  return (
    <>
      <PageHeader
        title="Audit log"
        description="A read-only record of changes to members, money and settings. Passwords are never stored here."
      />
      <Card>
        <div className="mb-[18px] grid gap-4 md:grid-cols-3">
          <Field label="Record type">
            <Select
              value={filters.subject_type}
              onChange={event => set({ subject_type: event.target.value })}
            >
              {subjects.map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="From date">
            <Input
              type="date"
              max={filters.to || undefined}
              value={filters.from}
              onChange={event => set({ from: event.target.value })}
            />
          </Field>
          <Field label="To date">
            <Input
              type="date"
              min={filters.from || undefined}
              value={filters.to}
              onChange={event => set({ to: event.target.value })}
            />
          </Field>
        </div>
        <DataTable
          columns={columns}
          rows={log.data?.rows}
          query={log}
          rowKey={row => row.id}
          empty="No activity found"
          emptyHint="Try another record type or date range."
        />
        {log.data && (
          <Pagination
            page={page}
            lastPage={log.data.lastPage}
            total={log.data.total}
            onChange={setPage}
          />
        )}
      </Card>
    </>
  );
}
