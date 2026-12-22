"use client";

import { Download } from "lucide-react";
import { useState } from "react";
import { appConfig } from "@/shared/config/app.config";
import { downloadCsv } from "@/shared/lib/download";
import { Button } from "@/shared/ui/button";
import { Field, Input, Select } from "@/shared/ui/field";
import { Notice } from "@/shared/ui/notice";
import { Pagination } from "@/shared/ui/pagination";
import { NetworkSelect } from "@/features/networks/network-select";
import { TransactionTable } from "./transaction-table";
import {
  emptyFilters,
  matchesFilters,
  type LedgerFilters,
} from "./transaction.filters";
import { useLedger, useStatementPdf } from "./transaction.hooks";
import { movements, type Movement } from "./transaction.model";

/** Filters, export, table and paging; shared by the ledger and member pages. */
export function LedgerPanel({
  memberId,
  initialStatus = "",
}: {
  memberId?: string;
  initialStatus?: LedgerFilters["status"];
}) {
  const [filters, setFilters] = useState({
    ...emptyFilters,
    status: initialStatus,
  });
  const [received, setReceived] = useState(false);
  const [page, setPage] = useState(1);
  const ledger = useLedger(filters, { memberId, received }, page);
  const pdf = useStatementPdf(memberId ?? "");

  const set = (change: Partial<LedgerFilters>) => {
    setFilters(current => ({ ...current, ...change }));
    setPage(1);
  };

  const returned = ledger.data?.rows;
  const rows = returned?.filter(row => matchesFilters(row, filters));
  const mismatch =
    !ledger.isPlaceholderData && returned?.length !== rows?.length;

  const exportCsv = () =>
    downloadCsv(
      [
        [
          "Record",
          "Reference",
          "Recorded",
          "Company",
          "Counterparty",
          "Movement",
          "Status",
          "Currency",
          "Amount",
          "Description",
        ],
        ...(rows ?? []).map(row => [
          row.id,
          row.reference,
          row.createdAt,
          row.company,
          row.counterparty,
          movements[row.movement],
          row.status,
          row.currency,
          row.amount,
          row.note,
        ]),
      ],
      `${memberId ? `member-${memberId}` : "ledger"}-page-${page}.csv`
    );

  return (
    <>
      <div className="no-print grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        {memberId && (
          <Field label="Show">
            <Select
              value={received ? "received" : "own"}
              onChange={event => {
                setReceived(event.target.value === "received");
                set({ movement: "" });
              }}
            >
              <option value="own">Account entries</option>
              <option value="received">Payments received</option>
            </Select>
          </Field>
        )}
        {!memberId && (
          <Field label="Network">
            <NetworkSelect
              value={filters.network_id}
              onChange={event => set({ network_id: event.target.value })}
            />
          </Field>
        )}
        {!memberId && (
          <Field label="Status">
            <Select
              value={filters.status}
              onChange={event =>
                set({ status: event.target.value as LedgerFilters["status"] })
              }
            >
              <option value="">All</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
            </Select>
          </Field>
        )}
        <Field label="Currency">
          <Select
            value={filters.currency}
            onChange={event => set({ currency: event.target.value })}
          >
            <option value="">All</option>
            {appConfig.currencies.map(code => (
              <option key={code}>{code}</option>
            ))}
          </Select>
        </Field>
        <Field label="Movement type">
          <Select
            disabled={received}
            value={filters.movement}
            onChange={event =>
              set({ movement: event.target.value as Movement | "" })
            }
          >
            <option value="">All</option>
            {Object.entries(movements)
              .filter(([key]) => key !== "other")
              .map(([key, label]) => (
                <option key={key} value={key}>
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
      <div className="my-6 flex flex-wrap items-center gap-3">
        <Button
          variant="outline"
          icon={<Download size={16} />}
          disabled={!rows?.length || ledger.isPlaceholderData}
          onClick={exportCsv}
        >
          Export this page (CSV)
        </Button>
        {memberId && !received && (
          <Button
            variant="outline"
            loading={pdf.isPending}
            onClick={() => pdf.mutate(filters)}
          >
            Download PDF
          </Button>
        )}
        <Button variant="ghost" onClick={() => window.print()}>
          Print this page
        </Button>
      </div>
      {mismatch && (
        <div className="mb-4">
          <Notice>
            The server returned rows outside this filter. They are hidden, so
            matching rows may be spread over other pages.
          </Notice>
        </div>
      )}
      <TransactionTable
        rows={rows}
        query={ledger}
        single={Boolean(memberId) && !received}
      />
      {ledger.data && (
        <Pagination
          page={page}
          lastPage={ledger.data.lastPage}
          total={ledger.data.total}
          onChange={setPage}
        />
      )}
    </>
  );
}
