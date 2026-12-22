"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { appConfig } from "@/shared/config/app.config";
import { dayKey, formatDate } from "@/shared/lib/date";
import { formatMoney, toCents } from "@/shared/lib/money";
import { Button } from "@/shared/ui/button";
import { DetailList } from "@/shared/ui/detail-list";
import { Checkbox, Field, Input, Select, Textarea } from "@/shared/ui/field";
import { FormError } from "@/shared/ui/form-error";
import { Modal } from "@/shared/ui/modal";
import { Notice } from "@/shared/ui/notice";
import {
  entryForm,
  type Entry,
  type EntryInput,
  type EntryType,
} from "./wallet.dto";
import { useRecordEntry } from "./wallet.hooks";
import type { Wallet } from "./wallet.model";

const copy = {
  add: {
    title: "Record confirmed bank credit",
    intro: `Use this only after ${appConfig.brand.name} has received and confirmed the member’s bank transfer.`,
    confirm: `I have confirmed actual receipt in ${appConfig.brand.name}’s bank account.`,
  },
  withdraw: {
    title: "Record money already returned",
    intro: `Use this after ${appConfig.brand.name} has returned the money outside this platform. This form records the deduction only.`,
    confirm: `I confirm ${appConfig.brand.name} has completed the external return.`,
  },
};

export default function EntryModal({
  type,
  memberId,
  memberName,
  wallets,
  onClose,
}: {
  type: EntryType;
  memberId: string;
  memberName: string;
  wallets: Wallet[];
  onClose: () => void;
}) {
  const [entry, setEntry] = useState<Entry | null>(null);
  const record = useRecordEntry(memberId, type);
  const { title, intro, confirm } = copy[type];
  const balanceOf = (currency: string) =>
    wallets.find(wallet => wallet.currency === currency)?.balance ?? 0;

  const form = useForm<EntryInput, unknown, Entry>({
    resolver: zodResolver(entryForm),
    defaultValues: {
      currency: wallets[0]?.currency || undefined,
      amount: "",
      reference: "",
      confirmedDate: dayKey(new Date()),
      note: "",
      confirmed: false,
    },
  });
  const { register, handleSubmit, setError, formState } = form;
  const { errors } = formState;

  const review = handleSubmit(values => {
    const balance = balanceOf(values.currency);
    if (type === "withdraw" && toCents(values.amount) > toCents(balance)) {
      setError("amount", {
        message: `Only ${formatMoney(balance, values.currency)} is available`,
      });
      return;
    }
    record.reset();
    setEntry(values);
  });

  const before = entry ? balanceOf(entry.currency) : 0;
  const after = entry
    ? (toCents(before) + toCents(entry.amount) * (type === "add" ? 1 : -1)) /
      100
    : 0;

  return (
    <Modal title={title} busy={record.isPending} onClose={onClose}>
      {/* Kept mounted during review so Back returns to the typed values. */}
      <form
        onSubmit={review}
        noValidate
        hidden={Boolean(entry)}
        className="space-y-5"
      >
        <p className="text-muted leading-6">{intro}</p>
        <p className="font-bold">
          {memberName} · #{memberId}
        </p>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Currency" error={errors.currency?.message}>
            <Select {...register("currency")}>
              {wallets.map(wallet => (
                <option key={wallet.currency} value={wallet.currency}>
                  {wallet.currency}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Amount" error={errors.amount?.message}>
            <Input
              inputMode="decimal"
              placeholder="0.00"
              {...register("amount")}
            />
          </Field>
          <Field
            label="Bank or return reference"
            error={errors.reference?.message}
          >
            <Input {...register("reference")} />
          </Field>
          <Field
            label="Confirmation date"
            error={errors.confirmedDate?.message}
          >
            <Input
              type="date"
              max={dayKey(new Date())}
              {...register("confirmedDate")}
            />
          </Field>
        </div>
        <Field label="Description" error={errors.note?.message}>
          <Textarea {...register("note")} />
        </Field>
        <Checkbox
          label={confirm}
          error={errors.confirmed?.message}
          {...register("confirmed")}
        />
        <FormError error={record.error} form={form} />
        <Button type="submit">Review entry</Button>
      </form>

      {entry && (
        <div className="space-y-5">
          <Notice>
            Review before recording. This updates the ledger; it does not
            initiate a bank transfer.
          </Notice>
          <DetailList
            items={[
              ["Company", memberName],
              ["Amount", formatMoney(entry.amount, entry.currency)],
              ["Balance before", formatMoney(before, entry.currency)],
              ["Expected balance after", formatMoney(after, entry.currency)],
              ["Reference", entry.reference],
              ["Confirmed date", formatDate(entry.confirmedDate)],
              ["Description", entry.note],
            ]}
          />
          <FormError
            error={record.error}
            form={form}
            onFieldErrors={() => setEntry(null)}
          />
          <div className="flex gap-3">
            <Button
              loading={record.isPending}
              onClick={() => record.mutate(entry, { onSuccess: onClose })}
            >
              Record ledger entry
            </Button>
            <Button
              variant="outline"
              disabled={record.isPending}
              onClick={() => setEntry(null)}
            >
              Back
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
}
