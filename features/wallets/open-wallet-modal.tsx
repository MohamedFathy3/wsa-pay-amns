"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { errorMessage } from "@/shared/api/api-error";
import type { Currency } from "@/shared/config/app.config";
import { Button } from "@/shared/ui/button";
import { Field, Input } from "@/shared/ui/field";
import { Modal } from "@/shared/ui/modal";
import { Notice } from "@/shared/ui/notice";
import { createWalletForm } from "./wallet.dto";
import { useOpenWallet } from "./wallet.hooks";

export default function OpenWalletModal({
  memberId,
  memberName,
  currency,
  onClose,
}: {
  memberId: string;
  memberName: string;
  currency: Currency;
  onClose: () => void;
}) {
  const open = useOpenWallet(memberId, currency);
  const { register, handleSubmit, formState } = useForm<
    z.input<typeof createWalletForm>,
    unknown,
    z.output<typeof createWalletForm>
  >({
    resolver: zodResolver(createWalletForm),
    defaultValues: { balance: "" },
  });
  return (
    <Modal title={`Enable ${currency}`} busy={open.isPending} onClose={onClose}>
      <form
        noValidate
        className="space-y-5"
        onSubmit={handleSubmit(({ balance }) =>
          open.mutate(balance, { onSuccess: onClose })
        )}
      >
        <p className="text-muted leading-6">
          Opens a {currency} wallet for {memberName}. The opening balance is
          credited to the member immediately.
        </p>
        <Field
          label={`Opening balance (${currency})`}
          error={formState.errors.balance?.message}
        >
          <Input
            inputMode="decimal"
            placeholder="0.00"
            {...register("balance")}
          />
        </Field>
        {open.error && <Notice tone="error">{errorMessage(open.error)}</Notice>}
        <Button type="submit" loading={open.isPending}>
          Open {currency} wallet
        </Button>
      </form>
    </Modal>
  );
}
