"use client";

import { FileDown } from "lucide-react";

import { useState } from "react";
import { formatDate, formatDateTime } from "@/shared/lib/date";
import { formatMoney } from "@/shared/lib/money";
import { Button } from "@/shared/ui/button";
import { ConfirmModal } from "@/shared/ui/confirm-modal";
import { DetailList, type Detail } from "@/shared/ui/detail-list";
import { Modal } from "@/shared/ui/modal";
import { Notice } from "@/shared/ui/notice";
import { useApproveTransaction, useReceipt } from "./transaction.hooks";
import {
  movements,
  type Movement,
  type Transaction,
} from "./transaction.model";

const effects: Record<Movement, string> = {
  add: "Adds the amount to the member’s wallet.",
  deposit:
    "Adds the amount to the member’s wallet. Confirm the bank receipt first.",
  withdraw: "Deducts the amount from the member’s wallet.",
  transfer: "Moves the amount from the sender’s wallet to the receiver’s.",
  other: "",
};

export function TransactionDetails({
  transaction: row,
  onClose,
}: {
  transaction: Transaction;
  onClose: () => void;
}) {
  const [approving, setApproving] = useState(false);
  const approve = useApproveTransaction();
  const receipt = useReceipt();
  const action = `Approve ${movements[row.movement].toLowerCase()}`;

  const details: Detail[] = [
    ["Record", `#${row.id}`],
    ["Company", row.company],
    ["Counterparty", row.counterparty],
    ["Type", movements[row.movement]],
    ["Status", row.status],
    ["Amount", formatMoney(row.amount, row.currency)],
    ["Bank reference", row.reference],
    ["Confirmed date", row.confirmedDate && formatDate(row.confirmedDate)],
    ["Recorded at", formatDateTime(row.createdAt)],
    ["Description", row.note],
  ];

  if (approving)
    return (
      <ConfirmModal
        title={action}
        confirmLabel={action}
        mutation={approve}
        input={row.id}
        onClose={onClose}
      >
        <Notice>
          {effects[row.movement]} This happens immediately and cannot be undone
          from this dashboard.
        </Notice>
        <DetailList items={details} />
      </ConfirmModal>
    );

  return (
    <Modal title="Ledger entry details" onClose={onClose}>
      <DetailList items={details} />
      <div className="mt-6 flex flex-wrap gap-2">
        {row.state === "pending" && row.movement !== "other" && (
          <Button onClick={() => setApproving(true)}>Review approval</Button>
        )}
        <Button
          variant="outline"
          icon={<FileDown size={17} />}
          loading={receipt.isPending}
          onClick={() => receipt.mutate(row.id)}
        >
          Download receipt (PDF)
        </Button>
      </div>
    </Modal>
  );
}
