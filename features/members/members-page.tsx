"use client";

import { Plus } from "lucide-react";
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
import { Field, Input, Select } from "@/shared/ui/field";
import { NetworkBadge } from "@/features/networks/network-badge";
import { NetworkSelect } from "@/features/networks/network-select";
import { PageHeader } from "@/shared/ui/page-header";
import { Pagination } from "@/shared/ui/pagination";
import { useMembers, usePrefetchMember } from "./member.hooks";
import { memberTone, type Member } from "./member.model";

const CreateMemberModal = dynamic(() => import("./create-member-modal"));

export function MembersPage() {
  const params = useSearchParams();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [network, setNetwork] = useState(params.get("network") ?? "");
  const [page, setPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const term = useDebounced(search.trim());
  const members = useMembers(
    { search: term, status, network_id: network },
    page
  );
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
      header: "Email",
      cell: row => (
        <span className="break-all">
          {row.companyEmail || row.loginEmail || "—"}
        </span>
      ),
    },
    {
      header: "Balances",
      cell: row =>
        row.wallets?.length ? (
          <div className="text-muted space-y-1.5 text-[11px] tabular-nums">
            {row.wallets.map(wallet => (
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
        <Link
          href={appConfig.routes.member(row.id)}
          onPointerEnter={() => prefetch(row.id)}
          onFocus={() => prefetch(row.id)}
          className="text-primary-dark font-bold whitespace-nowrap hover:underline"
        >
          Open member
        </Link>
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
        <div className="mb-[18px] grid gap-4 md:grid-cols-[2fr_1fr_1fr]">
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
          <Field label="Status">
            <Select
              value={status}
              onChange={event => {
                setStatus(event.target.value);
                setPage(1);
              }}
            >
              <option value="">All</option>
              {appConfig.memberStatuses.map(value => (
                <option key={value}>{value}</option>
              ))}
            </Select>
          </Field>
        </div>
        <DataTable
          columns={columns}
          rows={members.data?.rows}
          query={members}
          rowKey={row => row.id}
          empty="No members found"
          emptyHint="Try another name, ID, email or filter."
        />
        {members.data && (
          <Pagination
            page={page}
            lastPage={members.data.lastPage}
            total={members.data.total}
            onChange={setPage}
          />
        )}
      </Card>
      {creating && <CreateMemberModal onClose={() => setCreating(false)} />}
    </>
  );
}
