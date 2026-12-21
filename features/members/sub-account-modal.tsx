"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { errorMessage } from "@/shared/api/api-error";
import { Button } from "@/shared/ui/button";
import { Field, Input } from "@/shared/ui/field";
import { Modal } from "@/shared/ui/modal";
import { Notice } from "@/shared/ui/notice";
import { createSubAccountDto, type CreateSubAccount } from "./member.dto";
import { useAddSubAccount } from "./member.hooks";

const fields = [
  ["name", "Name", "text"],
  ["display_name", "Display name (optional)", "text"],
  ["email", "Email", "email"],
  ["phone", "Phone (optional)", "tel"],
] as const;

export default function SubAccountModal({
  memberId,
  onClose,
}: {
  memberId: string;
  onClose: () => void;
}) {
  const add = useAddSubAccount(memberId);
  const { register, handleSubmit, formState } = useForm<CreateSubAccount>({
    resolver: zodResolver(createSubAccountDto),
    defaultValues: { name: "", display_name: "", email: "", phone: "" },
  });
  return (
    <Modal title="Add company user" busy={add.isPending} onClose={onClose}>
      <form
        noValidate
        className="space-y-5"
        onSubmit={handleSubmit(values =>
          add.mutate(values, { onSuccess: onClose })
        )}
      >
        <div className="grid gap-5 sm:grid-cols-2">
          {fields.map(([name, label, type]) => (
            <Field
              key={name}
              label={label}
              error={formState.errors[name]?.message}
            >
              <Input type={type} {...register(name)} />
            </Field>
          ))}
        </div>
        <Notice>
          The backend gives new users a random password and keeps them pending.
          After adding, use “Approve sign-in” and “Email new password”.
        </Notice>
        {add.error && <Notice tone="error">{errorMessage(add.error)}</Notice>}
        <Button type="submit" loading={add.isPending}>
          Add user
        </Button>
      </form>
    </Modal>
  );
}
