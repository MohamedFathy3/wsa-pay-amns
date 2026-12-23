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
import type { CurrencyStatus } from "./currency.service";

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
              const empty = item.wallets === 0;
              const busy =
                setStatus.isPending &&
                setStatus.variables?.currency === item.currency;
              return (
                <li
                  key={item.currency}
                  className="flex min-h-[76px] flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div>
                    <p className="flex items-center gap-2 text-lg font-bold">
                      {item.currency}
                      {empty ? (
                        <Badge tone="neutral">No wallets yet</Badge>
                      ) : (
                        <Badge tone={item.active ? "success" : "neutral"}>
                          {item.active ? "On" : "Off"}
                        </Badge>
                      )}
                    </p>
                    <p className="text-muted mt-1 text-sm">
                      {empty
                        ? "No member has a wallet in this currency, so there is nothing to turn on or off yet"
                        : item.active
                          ? `Visible to all members · ${item.wallets} ${item.wallets === 1 ? "wallet" : "wallets"}`
                          : `Hidden from all members · ${item.wallets} ${item.wallets === 1 ? "wallet" : "wallets"}`}
                    </p>
                  </div>
                  <Button
                    variant={item.active ? "outline" : "primary"}
                    loading={busy}
                    disabled={empty || setStatus.isPending}
                    onClick={() =>
                      item.active
                        ? setPending(item)
                        : setStatus.mutate({
                            currency: item.currency,
                            active: true,
                          })
                    }
                  >
                    {item.active
                      ? `Turn off ${item.currency}`
                      : `Turn on ${item.currency}`}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
        <Notice>
          New member wallets open as &ldquo;on&rdquo;. After opening one in a
          currency that is off, turn the currency off again.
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
          <DetailList items={[["Currency", pending.currency]]} />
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
