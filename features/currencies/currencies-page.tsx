"use client";

import { useState } from "react";
import { ConfirmModal } from "@/shared/ui/confirm-modal";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";
import { DetailList } from "@/shared/ui/detail-list";
import { Notice } from "@/shared/ui/notice";
import { PageHeader } from "@/shared/ui/page-header";
import { Failed, Loading } from "@/shared/ui/states";
import type { CurrencyStatusInput } from "./currency.dto";
import { useCurrencyStatuses, useSetCurrencyStatus } from "./currency.hooks";
import type { CurrencyState, CurrencyStatus } from "./currency.service";

const badge: Record<
  CurrencyState,
  { tone: "success" | "neutral" | "warning"; label: string }
> = {
  on: { tone: "success", label: "On" },
  off: { tone: "neutral", label: "Off" },
  mixed: { tone: "warning", label: "Partly on" },
};

export function CurrenciesPage() {
  const statuses = useCurrencyStatuses();
  const setStatus = useSetCurrencyStatus();
  const [pending, setPending] = useState<CurrencyStatus | null>(null);

  return (
    <>
      <PageHeader
        title="Currencies"
        description="Turn a currency on or off for every member. A turned-off currency disappears from the member site and from member pages here; balances are kept."
      />
      <Card>
        {statuses.isPending ? (
          <Loading />
        ) : statuses.isError ? (
          <Failed error={statuses.error} onRetry={() => statuses.refetch()} />
        ) : (
          <ul className="divide-line divide-y">
            {statuses.data.map(item => {
              const turnOn = item.state !== "on";
              return (
                <li
                  key={item.currency}
                  className="flex min-h-[84px] flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="flex items-center gap-2 text-lg font-bold">
                      {item.currency}
                      <Badge tone={badge[item.state].tone}>
                        {badge[item.state].label}
                      </Badge>
                    </p>
                    <p className="text-muted mt-1 text-sm">
                      {item.wallets === 0
                        ? "No member wallets yet"
                        : `${item.activeWallets} of ${item.wallets} member wallets on`}
                    </p>
                  </div>
                  <Button
                    variant={turnOn ? "primary" : "outline"}
                    loading={
                      setStatus.isPending &&
                      setStatus.variables?.currency === item.currency
                    }
                    disabled={setStatus.isPending}
                    onClick={() =>
                      turnOn
                        ? setStatus.mutate({
                            currency: item.currency,
                            active: true,
                          })
                        : setPending(item)
                    }
                  >
                    {turnOn
                      ? `Turn on ${item.currency}`
                      : `Turn off ${item.currency}`}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
        <Notice>
          New wallets open as &ldquo;on&rdquo;. If you open a wallet in a
          currency that is off, turn the currency off again to hide it.
        </Notice>
      </Card>

      {pending && (
        <ConfirmModal
          danger
          title={`Turn off ${pending.currency} for all members`}
          confirmLabel={`Turn off ${pending.currency}`}
          mutation={setStatus}
          input={
            {
              currency: pending.currency,
              active: false,
            } satisfies CurrencyStatusInput
          }
          onClose={() => {
            setStatus.reset();
            setPending(null);
          }}
        >
          <DetailList
            items={[
              ["Currency", pending.currency],
              ["Member wallets affected", String(pending.wallets)],
            ]}
          />
          <Notice>
            {pending.currency} will disappear for every member: balances,
            payments and statements on the member site, and member pages here.
            Balances are kept and come back when you turn {pending.currency} on
            again.
          </Notice>
        </ConfirmModal>
      )}
    </>
  );
}
