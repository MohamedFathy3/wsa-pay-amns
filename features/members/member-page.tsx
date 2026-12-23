"use client";

import { ArrowLeft, Plus, Pencil, Trash2 } from "lucide-react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useState } from "react";
import { NetworkBadge } from "@/features/networks/network-badge";
import { useCurrencyStatuses } from "@/features/currencies/currency.hooks";
import { LedgerPanel } from "@/features/transactions/ledger-panel";
import type { EntryType } from "@/features/wallets/wallet.dto";
import {
  appConfig,
  type Currency,
  type MemberStatus,
} from "@/shared/config/app.config";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { ConfirmModal } from "@/shared/ui/confirm-modal";
import { DataTable } from "@/shared/ui/data-table";
import { DetailList } from "@/shared/ui/detail-list";
import { PageHeader } from "@/shared/ui/page-header";
import { Failed, Loading } from "@/shared/ui/states";
import { CurrencyAccess } from "./currency-access";
import {
  useApproveSubAccount,
  useEmailNewPassword,
  useMember,
  useMemberStatus,
} from "./member.hooks";
import { memberTone } from "./member.model";

const EntryModal = dynamic(() => import("@/features/wallets/entry-modal"));
const OpenWalletModal = dynamic(
  () => import("@/features/wallets/open-wallet-modal")
);
const SubAccountModal = dynamic(() => import("./sub-account-modal"));
const DeleteMemberModal = dynamic(() => import("./delete-member-modal"));
const EditMemberModal = dynamic(() => import("./edit-member-modal"));

const statusActions: Record<MemberStatus, string> = {
  approved: "Approve member",
  pending: "Move to pending",
  suspended: "Suspend member",
  deactivate: "Deactivate member",
};

type Dialog =
  | { kind: "entry"; type: EntryType }
  | { kind: "wallet"; currency: Currency }
  | { kind: "status"; status: MemberStatus }
  | { kind: "user" }
  | { kind: "delete" }
  | { kind: "edit" }
  | { kind: "password"; id: string; email: string }
  | { kind: "sign-in"; id: string; email: string }
  | null;

export function MemberPage({ id }: { id: string }) {
  const router = useRouter();
  const currencyStatuses = useCurrencyStatuses();
  const [dialog, setDialog] = useState<Dialog>(null);
  const query = useMember(id);
  const changeStatus = useMemberStatus(id);
  const emailPassword = useEmailNewPassword();
  const approveUser = useApproveSubAccount();
  const close = () => {
    setDialog(null);
    changeStatus.reset();
    emailPassword.reset();
    approveUser.reset();
  };

  if (query.isPending) return <Loading label="Loading member…" />;
  if (!query.data)
    return <Failed error={query.error} onRetry={() => void query.refetch()} />;

  const member = query.data;
  // A currency turned off on the Currencies page is hidden here too.
  const offCurrencies = (currencyStatuses.data ?? [])
    // "Off" only counts once wallets exist: with none the API reports false.
    .filter(item => !item.active && item.wallets > 0)
    .map(item => item.currency as string);
  const wallets = (member.wallets ?? []).filter(
    wallet => wallet.currency && wallet.active
  );

  return (
    <>
      <PageHeader
        title={member.name}
        description={[`#${id}`, member.country, member.network?.name]
          .filter(Boolean)
          .join(" · ")}
        eyebrow={
          <Link
            href={appConfig.routes.members}
            className="text-primary-dark mb-2 inline-flex items-center gap-1.5 font-bold hover:underline"
          >
            <ArrowLeft size={15} /> All members
          </Link>
        }
        actions={
          <>
            <Button
              icon={<Plus size={17} />}
              disabled={!wallets.length}
              onClick={() => setDialog({ kind: "entry", type: "add" })}
            >
              Record bank credit
            </Button>
            <Button
              variant="outline"
              disabled={!wallets.length}
              onClick={() => setDialog({ kind: "entry", type: "withdraw" })}
            >
              Record money returned
            </Button>
            <Button
              variant="outline"
              icon={<Pencil size={16} />}
              onClick={() => setDialog({ kind: "edit" })}
            >
              Edit member
            </Button>
            <Button
              variant="danger"
              icon={<Trash2 size={16} />}
              onClick={() => setDialog({ kind: "delete" })}
            >
              Delete member
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
        <Card
          title="Company information"
          aside={
            <Badge tone={memberTone(member.status)}>{member.status}</Badge>
          }
        >
          <DetailList
            items={[
              ["Company", member.companyName],
              ["Contact email", member.companyEmail],
              ["Phone", member.phone],
              ["Address", member.address],
              ["Administrator", member.administrator],
              ["Login email", member.loginEmail],
            ]}
          />
          <div className="border-line mt-5 rounded-md border p-3">
            <div className="text-muted mb-1.5 text-[11px] font-bold uppercase">
              Network
            </div>
            <NetworkBadge large network={member.network} />
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            {appConfig.memberStatuses
              .filter(status => status !== member.status)
              .map(status => (
                <Button
                  key={status}
                  small
                  variant={status === "approved" ? "outline" : "ghost"}
                  onClick={() => setDialog({ kind: "status", status })}
                >
                  {statusActions[status]}
                </Button>
              ))}
            <Button
              small
              variant="ghost"
              disabled={!member.loginEmail}
              onClick={() =>
                setDialog({ kind: "password", id, email: member.loginEmail })
              }
            >
              Email new password
            </Button>
          </div>
        </Card>
        <CurrencyAccess
          wallets={wallets}
          offCurrencies={offCurrencies}
          onEnable={currency => setDialog({ kind: "wallet", currency })}
        />
      </div>

      <Card
        className="mt-6"
        title="Authorised company users"
        aside={
          <Button
            variant="outline"
            small
            icon={<Plus size={14} />}
            onClick={() => setDialog({ kind: "user" })}
          >
            Add user
          </Button>
        }
      >
        <DataTable
          rows={member.subAccounts}
          rowKey={row => row.id}
          empty="No company users yet"
          columns={[
            { header: "Name", cell: row => row.name || "—" },
            { header: "Email", cell: row => row.email || "—" },
            { header: "Phone", cell: row => row.phone || "—" },
            {
              header: "Action",
              cell: ({ id: userId, email }) => (
                <div className="flex flex-wrap gap-1">
                  <Button
                    small
                    variant="ghost"
                    onClick={() =>
                      setDialog({ kind: "sign-in", id: userId, email })
                    }
                  >
                    Approve sign-in
                  </Button>
                  <Button
                    small
                    variant="ghost"
                    onClick={() =>
                      setDialog({ kind: "password", id: userId, email })
                    }
                  >
                    Email new password
                  </Button>
                </div>
              ),
            },
          ]}
        />
      </Card>

      {member.bankAccounts.length > 0 && (
        <Card className="mt-6" title="Member bank accounts">
          <DataTable
            rows={member.bankAccounts}
            rowKey={row => row.id}
            empty=""
            columns={[
              { header: "Account", cell: row => row.name || "—" },
              { header: "Number", cell: row => row.number || "—" },
              { header: "Bank", cell: row => row.bank || "—" },
              { header: "Country", cell: row => row.country || "—" },
              { header: "SWIFT", cell: row => row.swift || "—" },
            ]}
          />
        </Card>
      )}

      <Card className="mt-6" title="Member statement">
        <LedgerPanel memberId={id} />
      </Card>

      {dialog?.kind === "entry" && (
        <EntryModal
          type={dialog.type}
          memberId={id}
          memberName={member.name}
          wallets={wallets}
          onClose={close}
        />
      )}
      {dialog?.kind === "wallet" && (
        <OpenWalletModal
          memberId={id}
          memberName={member.name}
          currency={dialog.currency}
          onClose={close}
        />
      )}
      {dialog?.kind === "edit" && (
        <EditMemberModal member={member} onClose={close} />
      )}
      {dialog?.kind === "delete" && (
        <DeleteMemberModal
          member={member}
          onClose={close}
          onDeleted={() => router.replace(appConfig.routes.members)}
        />
      )}
      {dialog?.kind === "user" && (
        <SubAccountModal memberId={id} onClose={close} />
      )}
      {dialog?.kind === "password" && (
        <ConfirmModal
          title="Email new password"
          confirmLabel="Send new password"
          mutation={emailPassword}
          input={dialog.id}
          onClose={close}
        >
          <p className="leading-6">
            The current password stops working immediately and a new one is sent
            to <b>{dialog.email}</b>.
          </p>
        </ConfirmModal>
      )}
      {dialog?.kind === "sign-in" && (
        <ConfirmModal
          title="Approve sign-in"
          confirmLabel="Approve sign-in"
          mutation={approveUser}
          input={dialog.id}
          onClose={close}
        >
          <p className="leading-6">
            <b>{dialog.email}</b> will be able to sign in to the member portal.
          </p>
        </ConfirmModal>
      )}
      {dialog?.kind === "status" && (
        <ConfirmModal
          title={statusActions[dialog.status]}
          confirmLabel="Confirm"
          danger={["suspended", "deactivate"].includes(dialog.status)}
          mutation={changeStatus}
          input={dialog.status}
          onClose={close}
        >
          <p className="leading-6">
            {member.name} will change from <b>{member.status}</b> to{" "}
            <b>{dialog.status}</b>.
          </p>
        </ConfirmModal>
      )}
    </>
  );
}
