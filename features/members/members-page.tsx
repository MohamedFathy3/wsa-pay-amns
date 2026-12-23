"use client";

import { Plus, Trash2 } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { appConfig } from "@/shared/config/app.config";
import { formatMoney } from "@/shared/lib/money";
import { useDebounced } from "@/shared/lib/use-debounced";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { DataTable, TwoLines, type Column } from "@/shared/ui/data-table";
import { Field, Input } from "@/shared/ui/field";
import { Notice } from "@/shared/ui/notice";
import { NetworkBadge } from "@/features/networks/network-badge";
import { NetworkSelect } from "@/features/networks/network-select";
import { PageHeader } from "@/shared/ui/page-header";
import { Pagination } from "@/shared/ui/pagination";
import { useMembers, useMemberSearch, usePrefetchMember } from "./member.hooks";
import { memberTone, type Member } from "./member.model";

const CreateMemberModal = dynamic(() => import("./create-member-modal"));
const DeleteMemberModal = dynamic(() => import("./delete-member-modal"));

export function MembersPage() {
  const params = useSearchParams();
  const [search, setSearch] = useState("");
  const [network, setNetwork] = useState(params.get("network") ?? "");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Member | null>(null);
  const term = useDebounced(search.trim());
  const filtering = term !== "" || network !== "";
  const paged = useMembers(page, !filtering);
  const found = useMemberSearch(term, network);
  const members = filtering ? found : paged;
  const prefetch = usePrefetchMember();

  const columns: Column<Member>[] = [
    {
      header: "Member company",
      cell: row => (
        <TwoLines
          top={row.name}
          bottom={[`#${row.id}`, row.country].filter(Boolean).join(" · ")}
        />
      ),
    },
    {
      header: "Network",
      cell: row => <NetworkBadge network={row.network} />,
    },
    {
      header: "Status",
      cell: row => <Badge tone={memberTone(row.status)}>{row.status}</Badge>,
    },
    {
      header: "Emails",
      cell: row => (
        <dl className="space-y-1 text-[13px]">
          <div>
            <dt className="text-muted text-[11px] font-bold uppercase">
              Login email
            </dt>
            <dd className="break-all">{row.loginEmail || "—"}</dd>
          </div>
          <div>
            <dt className="text-muted text-[11px] font-bold uppercase">
              Company email
            </dt>
            <dd className="break-all">{row.companyEmail || "—"}</dd>
          </div>
        </dl>
      ),
    },
    {
      header: "Balances",
      cell: row =>
        row.wallets?.some(wallet => wallet.active) ? (
          <div className="text-muted space-y-1.5 text-[11px] tabular-nums">
            {row.wallets
              .filter(wallet => wallet.active)
              .map(wallet => (
                <div key={wallet.id || wallet.currency}>
                  {formatMoney(wallet.balance, wallet.currency)}
                </div>
              ))}
          </div>
        ) : (
          <span className="text-muted text-[11px]">
            {row.wallets ? "No open wallets" : "Open member to view"}
          </span>
        ),
    },
    {
      header: "Action",
      cell: row => (
        <div className="flex items-center gap-1">
          <Link
            href={appConfig.routes.member(row.id)}
            onPointerEnter={() => prefetch(row.id)}
            onFocus={() => prefetch(row.id)}
            className="text-primary-dark font-bold whitespace-nowrap hover:underline"
          >
            Open member
          </Link>
          <button
            type="button"
            aria-label={`Delete ${row.name}`}
            title="Delete member"
            onClick={() => setDeleting(row)}
            className="text-muted hover:bg-danger-soft hover:text-danger ml-2 grid size-9 place-items-center rounded-md transition-colors"
          >
            <Trash2 size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Members"
        description="Company access, enabled currencies and confirmed balances."
        actions={
          <Button icon={<Plus size={17} />} onClick={() => setCreating(true)}>
            Create member
          </Button>
        }
      />
      <Card>
        <div className="mb-[18px] grid gap-4 md:grid-cols-[2fr_1fr]">
          <Field label="Search members">
            <Input
              type="search"
              placeholder="Company name, member ID or email"
              value={search}
              onChange={event => {
                setSearch(event.target.value);
                setPage(1);
              }}
            />
          </Field>
          <Field label="Network">
            <NetworkSelect
              value={network}
              onChange={event => {
                setNetwork(event.target.value);
                setPage(1);
              }}
            />
          </Field>
        </div>
        <DataTable
          columns={columns}
          rows={members.data?.rows}
          query={members}
          rowKey={row => row.id}
          empty="No members found"
          emptyHint="Try another name, ID or email."
        />
        {filtering && found.data && !found.data.complete && (
          <div className="mt-4">
            <Notice>
              Searched {found.data.loaded} of {found.data.total} members. Open
              older members from the list pages.
            </Notice>
          </div>
        )}
        {!filtering && paged.data && (
          <Pagination
            page={page}
            lastPage={paged.data.lastPage}
            total={paged.data.total}
            onChange={setPage}
          />
        )}
      </Card>
      {creating && <CreateMemberModal onClose={() => setCreating(false)} />}
      {deleting && (
        <DeleteMemberModal
          member={deleting}
          onClose={() => setDeleting(null)}
        />
      )}
    </>
  );
}
