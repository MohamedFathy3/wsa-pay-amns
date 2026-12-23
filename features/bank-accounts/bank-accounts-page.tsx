"use client";

import { Plus } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { appConfig } from "@/shared/config/app.config";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { ConfirmModal } from "@/shared/ui/confirm-modal";
import { CrudPanel } from "@/shared/ui/crud-panel";
import { TwoLines } from "@/shared/ui/data-table";
import { DetailList } from "@/shared/ui/detail-list";
import { PageHeader } from "@/shared/ui/page-header";
import { bankAccountFields, bankAccountLabels } from "./bank-account.dto";
import { useBankAccounts } from "./bank-account.hooks";
import type { BankAccount } from "./bank-account.service";

const BankAccountModal = dynamic(() => import("./bank-account-modal"));

export function BankAccountsPage() {
  const [page, setPage] = useState(1);
  const [deleted, setDeleted] = useState(false);
  const [editing, setEditing] = useState<{
    account: BankAccount | null;
  } | null>(null);
  const [publishing, setPublishing] = useState<BankAccount | null>(null);
  const accounts = useBankAccounts({ page, deleted });
  const verb = publishing?.active ? "Unpublish" : "Publish";

  return (
    <>
      <PageHeader
        title={`${appConfig.brand.name} bank instructions`}
        description="Official receiving accounts. Members see the published ones."
        actions={
          <Button
            icon={<Plus size={17} />}
            onClick={() => setEditing({ account: null })}
          >
            Add account
          </Button>
        }
      />
      <CrudPanel
        {...accounts}
        title="Receiving accounts"
        page={page}
        deleted={deleted}
        nameOf={row => `${row.bank_name} · ${row.account_number}`}
        onPage={setPage}
        onDeletedChange={value => {
          setDeleted(value);
          setPage(1);
        }}
        onEdit={account => setEditing({ account })}
        extraActions={row => (
          <Button variant="ghost" small onClick={() => setPublishing(row)}>
            {row.active ? "Unpublish" : "Publish"}
          </Button>
        )}
        columns={[
          {
            header: "Account holder",
            cell: row => (
              <TwoLines
                top={row.account_name || "—"}
                bottom={row.account_number}
              />
            ),
          },
          {
            header: "Bank",
            cell: row => (
              <TwoLines top={row.bank_name || "—"} bottom={row.bank_country} />
            ),
          },
          {
            header: "Currency",
            cell: row =>
              row.currency ? (
                <Badge tone="neutral">{row.currency}</Badge>
              ) : (
                <span className="text-muted">—</span>
              ),
          },
          { header: "SWIFT / BIC", cell: row => row.swift || "—" },
          {
            header: "Status",
            cell: row => (
              <Badge tone={row.active ? "success" : "neutral"}>
                {row.active ? "Published" : "Not published"}
              </Badge>
            ),
          },
        ]}
      />
      {editing && (
        <BankAccountModal
          {...accounts}
          account={editing.account}
          onClose={() => setEditing(null)}
        />
      )}
      {publishing && (
        <ConfirmModal
          title={`${verb} bank instructions`}
          confirmLabel={verb}
          mutation={accounts.update}
          input={{ id: publishing.id, input: { active: !publishing.active } }}
          onClose={() => {
            accounts.update.reset();
            setPublishing(null);
          }}
        >
          <DetailList
            items={bankAccountFields.map(name => [
              bankAccountLabels[name],
              publishing[name],
            ])}
          />
        </ConfirmModal>
      )}
    </>
  );
}
