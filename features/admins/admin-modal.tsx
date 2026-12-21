"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { errorMessage } from "@/shared/api/api-error";
import { Button } from "@/shared/ui/button";
import { Field, Input } from "@/shared/ui/field";
import { Modal } from "@/shared/ui/modal";
import { Notice } from "@/shared/ui/notice";
import { createAdminDto, updateAdminDto, type AdminInput } from "./admin.dto";
import type { useAdmins } from "./admin.hooks";
import type { Admin } from "./admin.service";

export default function AdminModal({
  admin,
  create,
  update,
  onClose,
}: Pick<ReturnType<typeof useAdmins>, "create" | "update"> & {
  admin: Admin | null;
  onClose: () => void;
}) {
  const active = admin ? update : create;
  const { register, handleSubmit, getValues, formState } = useForm<
    AdminInput,
    unknown,
    z.output<typeof updateAdminDto>
  >({
    resolver: zodResolver(admin ? updateAdminDto : createAdminDto),
    defaultValues: {
      name: admin?.name ?? "",
      email: admin?.email ?? "",
      password: "",
    },
  });
  const { errors } = formState;
  const close = () => {
    active.reset();
    onClose();
  };
  // The service parses the raw values into the DTO, so it gets the raw values.
  const submit = handleSubmit(() => {
    const input = getValues();
    if (admin) update.mutate({ id: admin.id, input }, { onSuccess: close });
    else create.mutate(input, { onSuccess: close });
  });
  return (
    <Modal
      title={admin ? "Edit administrator" : "Add administrator"}
      busy={active.isPending}
      onClose={close}
    >
      <form noValidate onSubmit={submit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Full name" error={errors.name?.message}>
            <Input autoComplete="off" {...register("name")} />
          </Field>
          <Field label="Work email" error={errors.email?.message}>
            <Input type="email" autoComplete="off" {...register("email")} />
          </Field>
          <Field
            label={admin ? "New password (optional)" : "Password"}
            error={errors.password?.message}
          >
            <Input
              type="password"
              autoComplete="new-password"
              {...register("password")}
            />
          </Field>
        </div>
        {active.error && (
          <Notice tone="error">{errorMessage(active.error)}</Notice>
        )}
        <Button type="submit" loading={active.isPending}>
          {admin ? "Save changes" : "Add administrator"}
        </Button>
      </form>
    </Modal>
  );
}
