"use client";

import { Plus } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import { appConfig } from "@/shared/config/app.config";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { CrudPanel } from "@/shared/ui/crud-panel";
import { PageHeader } from "@/shared/ui/page-header";
import { NetworkBadge } from "./network-badge";
import { useNetworks } from "./network.hooks";
import type { Network } from "./network.model";

const NetworkModal = dynamic(() => import("./network-modal"));

export function NetworksPage() {
  const [page, setPage] = useState(1);
  const [deleted, setDeleted] = useState(false);
  const [editing, setEditing] = useState<{ network: Network | null } | null>(
    null
  );
  const networks = useNetworks({ page, deleted });

  return (
    <>
      <PageHeader
        title="Networks"
        description="Member networks with their logos. Members pick one when they register."
        actions={
          <Button
            icon={<Plus size={17} />}
            onClick={() => setEditing({ network: null })}
          >
            Add network
          </Button>
        }
      />
      <CrudPanel
        {...networks}
        title="All networks"
        page={page}
        deleted={deleted}
        nameOf={row => row.name}
        onPage={setPage}
        onDeletedChange={value => {
          setDeleted(value);
          setPage(1);
        }}
        onEdit={network => setEditing({ network })}
        columns={[
          {
            header: "Network",
            cell: row => <NetworkBadge large network={row} />,
          },
          {
            header: "Members",
            cell: row => (
              <Link
                href={`${appConfig.routes.members}?network=${row.id}`}
                className="text-primary-dark font-bold hover:underline"
              >
                {row.members ?? "—"} members
              </Link>
            ),
          },
          {
            header: "Status",
            cell: row => (
              <Badge tone={row.active ? "success" : "neutral"}>
                {row.active ? "Active" : "Hidden"}
              </Badge>
            ),
          },
        ]}
      />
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
