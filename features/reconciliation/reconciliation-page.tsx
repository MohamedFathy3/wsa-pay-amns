"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { useWallets } from "@/features/wallets/wallet.hooks";
import { appConfig } from "@/shared/config/app.config";
import {
  amountInput,
  formatMoney,
  sumMoney,
  toCents,
} from "@/shared/lib/money";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { DetailList } from "@/shared/ui/detail-list";
import { Field, Input, Select } from "@/shared/ui/field";
import { Notice } from "@/shared/ui/notice";
import { PageHeader } from "@/shared/ui/page-header";
import { Failed, Loading } from "@/shared/ui/states";

const compareForm = z.object({
  currency: z.enum(appConfig.currencies),
  bank: amountInput,
});
type CompareInput = z.input<typeof compareForm>;
type Compare = z.output<typeof compareForm>;

export function ReconciliationPage() {
  const wallets = useWallets();
  const [result, setResult] = useState<Compare | null>(null);
  const { register, control, handleSubmit, formState } = useForm<
    CompareInput,
    unknown,
    Compare
  >({
    resolver: zodResolver(compareForm),
    defaultValues: { currency: appConfig.currencies[0], bank: "" },
  });
  const currency = useWatch({ control, name: "currency" });

  const liability = (code: string) =>
    sumMoney(
      (wallets.data?.rows ?? [])
        .filter(wallet => wallet.currency === code)
        .map(wallet => wallet.balance)
    );
  const difference = result
    ? (toCents(result.bank) - toCents(liability(result.currency))) / 100
    : 0;

  return (
    <>
      <PageHeader
        title="Bank reconciliation"
        description="Compare the actual bank position with total balances owed to members, in one currency."
      />
      <div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
        <Card title="Compare current bank position">
          <form
            noValidate
            onSubmit={handleSubmit(setResult)}
            className="space-y-6"
          >
            <p className="text-muted leading-6">
              Enter the bank balance allocated to member funds. Do not include
              unrelated operating funds.
            </p>
            <Field label="Currency">
              <Select {...register("currency")}>
                {appConfig.currencies.map(code => (
                  <option key={code}>{code}</option>
                ))}
              </Select>
            </Field>
            <Field
              label="Confirmed bank balance"
              error={formState.errors.bank?.message}
            >
              <Input
                inputMode="decimal"
                placeholder="0.00"
                {...register("bank")}
              />
            </Field>
            <Button type="submit" disabled={!wallets.data?.complete}>
              Compare
            </Button>
          </form>
        </Card>
        <Card title="Current member liability">
          {wallets.isPending ? (
            <Loading />
          ) : wallets.isError ? (
            <Failed
              error={wallets.error}
              onRetry={() => void wallets.refetch()}
            />
          ) : (
            <div className="space-y-5">
              <p className="text-primary-dark text-[34px] font-bold tracking-tight tabular-nums">
                {formatMoney(liability(currency), currency)}
              </p>
              {wallets.data.complete ? (
                <p className="leading-6">
                  Sum of all {currency} wallets returned by the backend.
                </p>
              ) : (
                <Notice tone="error">
                  Only {wallets.data.rows.length} of {wallets.data.total}{" "}
                  wallets were read, so this total is incomplete and comparison
                  is off.
                </Notice>
              )}
              <Notice>
                Internal payments move money between members. They do not change
                the total liability or the bank balance.
              </Notice>
            </div>
          )}
        </Card>
      </div>
      {result && wallets.data?.complete && (
        <Card className="mt-6" title={`Result · ${result.currency}`}>
          <DetailList
            items={[
              ["Bank position", formatMoney(result.bank, result.currency)],
              [
                "Member liability",
                formatMoney(liability(result.currency), result.currency),
              ],
              [
                "Difference",
                <b key="difference">
                  {formatMoney(difference, result.currency)}
                </b>,
              ],
            ]}
          />
          <div className="mt-5">
            <Notice>
              This comparison is not saved. History needs a reconciliation
              endpoint in the backend.
            </Notice>
          </div>
        </Card>
      )}
    </>
  );
}
