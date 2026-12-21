"use client";

import type { UseMutationResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { errorMessage } from "@/shared/api/api-error";
import { Button } from "./button";
import { Modal } from "./modal";
import { Notice } from "./notice";

/** Review step before a write: shows what will happen, then runs the mutation. */
export function ConfirmModal<Input>({
  title,
  confirmLabel,
  danger,
  mutation,
  input,
  onClose,
  onSuccess = onClose,
  children,
}: {
  title: string;
  confirmLabel: string;
  danger?: boolean;
  mutation: UseMutationResult<unknown, Error, Input>;
  input: Input;
  onClose: () => void;
  /** Defaults to closing the dialog. */
  onSuccess?: () => void;
  children: ReactNode;
}) {
  return (
    <Modal title={title} busy={mutation.isPending} onClose={onClose}>
      <div className="space-y-5">
        {children}
        {mutation.error && (
          <Notice tone="error">{errorMessage(mutation.error)}</Notice>
        )}
        <div className="flex flex-wrap gap-3">
          <Button
            variant={danger ? "danger" : "primary"}
            loading={mutation.isPending}
            onClick={() => mutation.mutate(input, { onSuccess })}
          >
            {confirmLabel}
          </Button>
          <Button
            variant="outline"
            disabled={mutation.isPending}
            onClick={onClose}
          >
            Cancel
          </Button>
        </div>
      </div>
    </Modal>
  );
}
