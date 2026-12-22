"use client";

import { Pencil, Plus } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { appConfig } from "@/shared/config/app.config";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { DataTable, type Column } from "@/shared/ui/data-table";
import { PageHeader } from "@/shared/ui/page-header";
import { Pagination } from "@/shared/ui/pagination";
import { NetworkBadge } from "./network-badge";
import { useNetworks } from "./network.hooks";
import type { Network } from "./network.model";

const NetworkModal = dynamic(() => import("./network-modal"));

export function NetworksPage() {
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<{ network: Network | null } | null>(
    null
  );
  const networks = useNetworks(page);

  const columns: Column<Network>[] = [
    { header: "Network", cell: row => <NetworkBadge large network={row} /> },
    { header: "ID", cell: row => `#${row.id}` },
    {
      header: "Action",
      cell: row => (
        <div className="flex flex-wrap gap-1">
          <Button
            small
            variant="ghost"
            icon={<Pencil size={15} />}
            onClick={() => setEditing({ network: row })}
          >
            Rename
          </Button>
          <Link
            href={`${appConfig.routes.members}?network=${row.id}`}
            className="text-primary-dark inline-flex h-9 items-center px-3 text-sm font-bold hover:underline"
          >
            View members
          </Link>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageHeader
        title="Networks"
        description="Member networks. Members choose one when they apply, and partners can filter by it."
        actions={
          <Button
            icon={<Plus size={17} />}
            onClick={() => setEditing({ network: null })}
          >
            Add network
          </Button>
        }
      />
      <Card>
        <DataTable
          columns={columns}
          rows={networks.list.data?.rows}
          query={networks.list}
          rowKey={row => row.id}
          empty="No networks yet"
          emptyHint="Add the first network so members can choose it."
        />
        {networks.list.data && (
          <Pagination
            page={page}
            lastPage={networks.list.data.lastPage}
            total={networks.list.data.total}
            onChange={setPage}
          />
        )}
      </Card>
      {editing && (
        <NetworkModal
          {...networks}
          network={editing.network}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
