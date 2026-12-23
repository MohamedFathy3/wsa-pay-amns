import type { Wallet } from "@/features/wallets/wallet.model";
import { appConfig, type Currency } from "@/shared/config/app.config";
import { formatMoney } from "@/shared/lib/money";
import { Badge } from "@/shared/ui/badge";
import { Button } from "@/shared/ui/button";
import { Card } from "@/shared/ui/card";

const mainCurrencies: readonly Currency[] = appConfig.mainCurrencies;

export const CurrencyAccess = ({
  wallets,
  onEnable,
  offCurrencies = [],
}: {
  wallets: Wallet[];
  onEnable: (currency: Currency) => void;
  /** Turned off for all members on the Currencies page. */
  offCurrencies?: readonly string[];
}) => (
  <Card title="Currency access">
    <p className="text-muted mb-3 leading-6">
      Each currency has its own wallet and balance. Enable a currency to open
      its wallet.
    </p>
    {appConfig.currencies
      .filter(
        currency =>
          !offCurrencies.includes(currency) &&
          (mainCurrencies.includes(currency) ||
            wallets.some(wallet => wallet.currency === currency))
      )
      .map(currency => {
        const wallet = wallets.find(item => item.currency === currency);
        return (
          <div
            key={currency}
            className="border-line flex min-h-[77px] items-center justify-between gap-3 border-b"
          >
            <div>
              <p className="font-bold">{currency}</p>
              <p className="text-muted mt-1.5 text-xs tabular-nums">
                {wallet ? formatMoney(wallet.balance, currency) : "Not opened"}
              </p>
            </div>
            {wallet ? (
              <Badge tone="success">Enabled</Badge>
            ) : (
              <Button small onClick={() => onEnable(currency)}>
                Enable {currency}
              </Button>
            )}
          </div>
        );
      })}
  </Card>
);
