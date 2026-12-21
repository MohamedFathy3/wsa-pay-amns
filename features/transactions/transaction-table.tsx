"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { formatDate } from "@/shared/lib/date";
import { formatMoney } from "@/shared/lib/money";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { DataTable, TwoLines, type Column } from "@/shared/ui/data-table";
import { movements, stateTone, type Transaction } from "./transaction.model";

const TransactionDetails = dynamic(() =>
  import("./transaction-details").then(module => module.TransactionDetails)
);

type Props = Pick<
  Parameters<typeof DataTable<Transaction>>[0],
  "rows" | "query"
> & {
  /** Hide the company column inside one member's page. */ single?: boolean;
};

export function TransactionTable({ rows, query, single }: Props) {
  const [selected, setSelected] = useState<Transaction | null>(null);

  const columns: Column<Transaction>[] = [
    {
      header: "Recorded / reference",
      cell: row => (
        <TwoLines
          top={row.reference || `#${row.id}`}
          bottom={formatDate(row.createdAt)}
        />
      ),
    },
    single
      ? {
          header: "Counterparty / description",
          cell: row => row.counterparty || row.note || row.company || "—",
        }
      : {
          header: "Company → counterparty",
          cell: row => (
            <TwoLines
              top={row.company || row.note || "—"}
              bottom={row.counterparty}
            />
          ),
        },
    {
      header: "Movement",
      cell: row => (
        <div className="space-y-1.5">
          <div>{movements[row.movement]}</div>
          <Badge tone={stateTone[row.state]}>{row.status}</Badge>
        </div>
      ),
    },
    {
      header: "Amount",
      right: true,
      cell: row => formatMoney(row.amount, row.currency),
    },
    {
      header: "Action",
      cell: row => (
        <Button variant="ghost" small onClick={() => setSelected(row)}>
          View details
        </Button>
      ),
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        rows={rows}
        query={query}
        rowKey={row => row.id}
        empty="No transactions found"
        emptyHint="Try a different filter or date range."
      />
      {selected && (
        <TransactionDetails
          transaction={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </>
  );
}
