"use client";

import { Plus } from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import { useAuth } from "@/features/auth/auth.hooks";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { CrudPanel } from "@/shared/ui/crud-panel";
import { DataTable } from "@/shared/ui/data-table";
import { Notice } from "@/shared/ui/notice";
import { PageHeader } from "@/shared/ui/page-header";
import { useAdmins, useRoles } from "./admin.hooks";
import type { Admin } from "./admin.service";

const AdminModal = dynamic(() => import("./admin-modal"));
const AssignRoleModal = dynamic(() => import("./assign-role-modal"));

export function AdminsPage() {
  const { admin: current } = useAuth();
  const [page, setPage] = useState(1);
  const [deleted, setDeleted] = useState(false);
  const [editing, setEditing] = useState<{ admin: Admin | null } | null>(null);
  const [assigning, setAssigning] = useState<Admin | null>(null);
  const admins = useAdmins({ page, deleted });
  const roles = useRoles();
  return (
    <>
      <PageHeader
        title="Admin access"
        description="Staff access is separate from member-company users."
        actions={
          <Button
            icon={<Plus size={17} />}
            onClick={() => setEditing({ admin: null })}
          >
            Add administrator
          </Button>
        }
      />
      <CrudPanel
        {...admins}
        title="Administrators"
        page={page}
        deleted={deleted}
        nameOf={row => row.name || row.email}
        // Prevents locking yourself out.
        canDelete={row => row.id !== current?.id}
        onPage={setPage}
        onDeletedChange={value => {
          setDeleted(value);
          setPage(1);
        }}
        onEdit={admin => setEditing({ admin })}
        extraActions={admin => (
          <Button
            variant="ghost"
            small
            disabled={!roles.data?.length}
            onClick={() => setAssigning(admin)}
          >
            Assign role
          </Button>
        )}
        columns={[
          { header: "Name", cell: row => row.name || "—" },
          { header: "Email", cell: row => row.email || "—" },
        ]}
      />
      <Card className="mt-6" title="Roles and permissions">
        <div className="mb-5">
          <Notice>
            Roles are saved, but the backend does not check them yet. Every
            administrator can currently do everything.
          </Notice>
        </div>
        <DataTable
          rows={roles.data}
          query={roles}
          rowKey={row => row.id}
          empty="No roles have been created"
          columns={[
            { header: "Role", cell: row => <b>{row.name}</b> },
            {
              header: "Permissions",
              cell: row => (
                <div className="flex flex-wrap gap-1.5">
                  {row.permissions.map(permission => (
                    <Badge key={permission} tone="neutral">
                      {permission}
                    </Badge>
                  ))}
                  {!row.permissions.length && "—"}
                </div>
              ),
            },
          ]}
        />
      </Card>
      {assigning && (
        <AssignRoleModal
          admin={assigning}
          roles={roles.data ?? []}
          onClose={() => setAssigning(null)}
        />
      )}
      {editing && (
        <AdminModal
          {...admins}
          admin={editing.admin}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  );
}
