"use client";

import { useState } from "react";
import { errorMessage } from "@/shared/api/api-error";
import { Button } from "@/shared/ui/button";
import { Field } from "@/shared/ui/field";
import { Modal } from "@/shared/ui/modal";
import { Notice } from "@/shared/ui/notice";
import { NetworkBadge } from "./network-badge";
import { NetworkSelect } from "./network-select";
import { useMemberNetwork, useNetworkOptions } from "./network.hooks";
import type { Network } from "./network.model";

export default function MemberNetworkModal({
  memberId,
  current,
  onClose,
}: {
  memberId: string;
  current: Network | null;
  onClose: () => void;
}) {
  const [value, setValue] = useState(current?.id ?? "");
  const options = useNetworkOptions();
  const save = useMemberNetwork(memberId);
  const chosen = options.data?.find(item => item.id === value) ?? null;

  return (
    <Modal title="Change network" busy={save.isPending} onClose={onClose}>
      <form
        className="space-y-5"
        onSubmit={event => {
          event.preventDefault();
          save.mutate(value, { onSuccess: onClose });
        }}
      >
        <Field label="Network">
          <NetworkSelect
            emptyLabel="No network"
            value={value}
            onChange={event => setValue(event.target.value)}
          />
        </Field>
        <div className="border-line bg-canvas rounded-md border p-4">
          <NetworkBadge large network={chosen} />
        </div>
        {save.error && <Notice tone="error">{errorMessage(save.error)}</Notice>}
        <Button
          type="submit"
          loading={save.isPending}
          disabled={value === (current?.id ?? "")}
        >
          Save network
        </Button>
      </form>
    </Modal>
  );
}
