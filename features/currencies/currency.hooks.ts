import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import { useApiMutation } from "@/shared/api/use-api-mutation";
import type { CurrencyStatusInput } from "./currency.dto";
import { currencyService } from "./currency.service";

export const useCurrencyStatuses = () =>
  useQuery({
    queryKey: queryKeys.currencyStatus,
    queryFn: () => currencyService.statuses(),
    staleTime: 60_000,
  });

export const useSetCurrencyStatus = () =>
  useApiMutation({
    mutationFn: (input: CurrencyStatusInput) =>
      currencyService.setStatus(input),
    success: "Currency updated for all members.",
    invalidate: [
      queryKeys.currencyStatus,
      queryKeys.members,
      queryKeys.wallets,
    ],
  });
