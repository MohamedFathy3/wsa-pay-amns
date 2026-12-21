import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import { useApiMutation } from "@/shared/api/use-api-mutation";
import type { Currency } from "@/shared/config/app.config";
import type { Entry, EntryType } from "./wallet.dto";
import { walletService } from "./wallet.service";

const affected = [queryKeys.members, queryKeys.wallets, queryKeys.transactions];

export const useWallets = () =>
  useQuery({
    queryKey: queryKeys.wallets,
    queryFn: () => walletService.all(),
  });

export const useOpenWallet = (memberId: string, currency: Currency) =>
  useApiMutation({
    mutationFn: (balance: number) =>
      walletService.open(memberId, currency, balance),
    success: `${currency} wallet opened.`,
    invalidate: affected,
  });

export const useRecordEntry = (memberId: string, type: EntryType) =>
  useApiMutation({
    mutationFn: (entry: Entry) => walletService.record(memberId, type, entry),
    success:
      type === "add" ? "Confirmed bank credit sent." : "External return sent.",
    invalidate: affected,
  });
