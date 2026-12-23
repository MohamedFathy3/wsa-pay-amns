"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { appConfig } from "@/shared/config/app.config";
import { Button } from "@/shared/ui/button";
import { Checkbox, Field, Input, Select } from "@/shared/ui/field";
import { FormError } from "@/shared/ui/form-error";
import { Modal } from "@/shared/ui/modal";
import { Notice } from "@/shared/ui/notice";
import {
  bankAccountDto,
  bankAccountFields,
  bankAccountLabels,
  type BankAccountInput,
} from "./bank-account.dto";
import type { useBankAccounts } from "./bank-account.hooks";
import type { BankAccount } from "./bank-account.service";

const empty = {
  ...Object.fromEntries(bankAccountFields.map(name => [name, ""])),
  account_type: "AccountNumber",
  active: false,
} as BankAccountInput;

export default function BankAccountModal({
  account,
  create,
  update,
  onClose,
}: Pick<ReturnType<typeof useBankAccounts>, "create" | "update"> & {
  account: BankAccount | null;
  onClose: () => void;
}) {
  const saving = account ? update : create;
  const form = useForm<BankAccountInput>({
    resolver: zodResolver(bankAccountDto),
    defaultValues: account
      ? {
          ...account,
          account_type:
            account.account_type === "IBAN" ? "IBAN" : "AccountNumber",
        }
      : empty,
  });
  const { register, handleSubmit, formState } = form;
  const close = () => {
    saving.reset();
    onClose();
  };
  const submit = handleSubmit(input => {
    if (account) update.mutate({ id: account.id, input }, { onSuccess: close });
    else create.mutate(input, { onSuccess: close });
  });
  return (
    <Modal
      title={account ? "Edit bank instructions" : "Add bank instructions"}
      busy={saving.isPending}
      onClose={close}
    >
      <form noValidate onSubmit={submit} className="space-y-5">
        <Notice>
          Members see these instructions after publication. Verify every detail
          with {appConfig.brand.name} finance.
        </Notice>
        <div className="grid gap-5 sm:grid-cols-2">
          {bankAccountFields.map(name => (
            <Field
              key={name}
              label={bankAccountLabels[name]}
              error={formState.errors[name]?.message}
            >
              {name === "account_type" ? (
                <Select {...register(name)}>
                  <option value="AccountNumber">Account number</option>
                  <option value="IBAN">IBAN</option>
                </Select>
              ) : name === "currency" ? (
                <Select {...register(name)}>
                  <option value="">Select currency</option>
                  {appConfig.mainCurrencies.map(code => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </Select>
              ) : (
                <Input autoComplete="off" {...register(name)} />
              )}
            </Field>
          ))}
        </div>
        <Checkbox label="Publish to members" {...register("active")} />
        <FormError error={saving.error} form={form} />
        <Button type="submit" loading={saving.isPending}>
          Save instructions
        </Button>
      </form>
    </Modal>
  );
}
