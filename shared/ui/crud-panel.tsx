"use client";

import type { UseMutationResult, UseQueryResult } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import type { Page } from "@/shared/api/list";
import { Button } from "./button";
import { Card } from "./card";
import { ConfirmModal } from "./confirm-modal";
import { DataTable, type Column } from "./data-table";
import { Checkbox } from "./field";
import { Pagination } from "./pagination";

type Action = UseMutationResult<unknown, Error, string>;

/** Table with edit, delete, restore and permanent delete for one resource. */
export function CrudPanel<T extends { id: string }>({
  title,
  columns,
  list,
  page,
  deleted,
  remove,
  restore,
  forceRemove,
  nameOf,
  canDelete = () => true,
  onPage,
  onDeletedChange,
  onEdit,
  extraActions,
}: {
  title: string;
  columns: Column<T>[];
  list: UseQueryResult<Page<T>>;
  page: number;
  deleted: boolean;
  remove: Action;
  restore: Action;
  forceRemove: Action;
  nameOf: (row: T) => string;
  canDelete?: (row: T) => boolean;
  onPage: (page: number) => void;
  onDeletedChange: (deleted: boolean) => void;
  onEdit: (row: T) => void;
  extraActions?: (row: T) => ReactNode;
}) {
  const [target, setTarget] = useState<T | null>(null);
  const removal = deleted ? forceRemove : remove;
  const actions: Column<T> = {
    header: "Action",
    cell: row => (
      <div className="flex flex-wrap gap-1">
        {deleted ? (
          <Button
            variant="ghost"
            small
            disabled={restore.isPending}
            loading={restore.isPending && restore.variables === row.id}
            onClick={() => restore.mutate(row.id)}
          >
            Restore
          </Button>
        ) : (
          <>
            <Button variant="ghost" small onClick={() => onEdit(row)}>
              Edit
            </Button>
            {extraActions?.(row)}
          </>
        )}
        {canDelete(row) && (
          <Button variant="danger-ghost" small onClick={() => setTarget(row)}>
            {deleted ? "Delete permanently" : "Delete"}
          </Button>
        )}
      </div>
    ),
  };
  return (
    <Card
      title={title}
      aside={
        <Checkbox
          label="Show deleted"
          checked={deleted}
          onChange={event => onDeletedChange(event.target.checked)}
        />
      }
    >
      <DataTable
        columns={[...columns, actions]}
        rows={list.data?.rows}
        query={list}
        rowKey={row => row.id}
        empty={deleted ? "No deleted records" : "No records yet"}
      />
      {list.data && (
        <Pagination
          page={page}
          lastPage={list.data.lastPage}
          total={list.data.total}
          onChange={onPage}
        />
      )}
      {target && (
        <ConfirmModal
          danger
          title={deleted ? "Delete permanently" : "Delete record"}
          confirmLabel={deleted ? "Delete permanently" : "Delete"}
          mutation={removal}
          input={target.id}
          onClose={() => {
            removal.reset();
            setTarget(null);
          }}
        >
          <p className="leading-6">
            Delete <b>{nameOf(target)}</b>?{" "}
            {deleted
              ? "This cannot be undone."
              : "You can restore it from “Show deleted”."}
          </p>
        </ConfirmModal>
      )}
    </Card>
  );
}
