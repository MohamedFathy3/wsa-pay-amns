import { useQuery, useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import { useApiMutation } from "@/shared/api/use-api-mutation";
import type { CurrencyStatusInput } from "./currency.dto";
import {
  activeFromReply,
  currencyService,
  type CurrencyStatus,
} from "./currency.service";

export const useCurrencyStatuses = () =>
  useQuery({
    queryKey: queryKeys.currencyStatus,
    queryFn: () => currencyService.statuses(),
    staleTime: 30_000,
  });

export const useSetCurrencyStatus = () => {
  const client = useQueryClient();
  return useApiMutation({
    mutationFn: (input: CurrencyStatusInput) =>
      currencyService.setStatus(input),
    success: "Currency updated for all members.",
    // The page flips at once from the API reply, then re-reads
    // /wallets/currencies-status in the background.
    onSuccess: (reply, input) => {
      const active = activeFromReply(reply, input.active);
      client.setQueryData<CurrencyStatus[]>(queryKeys.currencyStatus, rows =>
        rows?.map(row =>
          row.currency === input.currency ? { ...row, active } : row
        )
      );
    },
    invalidate: [
      queryKeys.currencyStatus,
      queryKeys.members,
      queryKeys.wallets,
    ],
  });
};
