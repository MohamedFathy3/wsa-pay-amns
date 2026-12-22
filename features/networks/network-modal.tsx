"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { errorMessage } from "@/shared/api/api-error";
import { Button } from "@/shared/ui/button";
import { Checkbox, Field, Input } from "@/shared/ui/field";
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
  const [preview, setPreview] = useState(network?.logo ?? "");
  const { register, control, handleSubmit, setValue, watch, formState } =
    useForm<NetworkInput>({
      resolver: zodResolver(networkDto),
      defaultValues: {
        name: network?.name ?? "",
        active: network?.active ?? true,
      },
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
      title={network ? "Edit network" : "Add network"}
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
              logo: preview,
              active: true,
              members: null,
            }}
          />
        </div>
        <Field label="Network name" error={formState.errors.name?.message}>
          <Input autoComplete="off" {...register("name")} />
        </Field>
        <Controller
          control={control}
          name="logo"
          render={({ field: { onChange, onBlur, name: field, ref } }) => (
            <Field
              label="Logo (PNG, JPG or SVG, up to 2 MB)"
              error={formState.errors.logo?.message}
            >
              <Input
                type="file"
                accept="image/*"
                name={field}
                ref={ref}
                onBlur={onBlur}
                onChange={event => {
                  const file = event.target.files?.[0];
                  onChange(file);
                  setValue("remove_logo", false);
                  if (file) setPreview(URL.createObjectURL(file));
                }}
              />
            </Field>
          )}
        />
        {network?.logo && (
          <Checkbox
            label="Remove the current logo"
            {...register("remove_logo", {
              onChange: event =>
                setPreview(event.target.checked ? "" : network.logo),
            })}
          />
        )}
        <Checkbox
          label="Active (members can choose it when registering)"
          {...register("active")}
        />
        {saving.error && (
          <Notice tone="error">{errorMessage(saving.error)}</Notice>
        )}
        <Button type="submit" loading={saving.isPending}>
          {network ? "Save changes" : "Add network"}
        </Button>
      </form>
    </Modal>
  );
}
