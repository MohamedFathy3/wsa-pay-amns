"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { errorMessage } from "@/shared/api/api-error";
import { Button } from "@/shared/ui/button";
import { Field, Input } from "@/shared/ui/field";
import { Modal } from "@/shared/ui/modal";
import { Notice } from "@/shared/ui/notice";
import { NetworkBadge } from "./network-badge";
import { networkDto, type NetworkInput } from "./network.dto";
import type { useNetworks } from "./network.hooks";
import type { Network } from "./network.model";

export default function NetworkModal({
  network,
  create,
  update,
  onClose,
}: Pick<ReturnType<typeof useNetworks>, "create" | "update"> & {
  network: Network | null;
  onClose: () => void;
}) {
  const saving = network ? update : create;
  const { register, handleSubmit, watch, formState } = useForm<NetworkInput>({
    resolver: zodResolver(networkDto),
    defaultValues: { name: network?.name ?? "" },
  });
  const name = watch("name");
  const close = () => {
    saving.reset();
    onClose();
  };
  const submit = handleSubmit(input => {
    if (network) update.mutate({ id: network.id, input }, { onSuccess: close });
    else create.mutate(input, { onSuccess: close });
  });

  return (
    <Modal
      title={network ? "Rename network" : "Add network"}
      busy={saving.isPending}
      onClose={close}
    >
      <form noValidate onSubmit={submit} className="space-y-5">
        <div className="border-line bg-canvas rounded-md border p-4">
          <NetworkBadge
            large
            network={{
              id: "",
              name: name || "Network name",
              logo: network?.logo ?? "",
            }}
          />
        </div>
        <Field label="Network name" error={formState.errors.name?.message}>
          <Input autoComplete="off" {...register("name")} />
        </Field>
        {saving.error && (
          <Notice tone="error">{errorMessage(saving.error)}</Notice>
        )}
        <Button type="submit" loading={saving.isPending}>
          {network ? "Save name" : "Add network"}
        </Button>
      </form>
    </Modal>
  );
}
