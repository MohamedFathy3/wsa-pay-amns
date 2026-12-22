import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import { useApiMutation } from "@/shared/api/use-api-mutation";
import { pagedQuery } from "@/shared/providers/query-provider";
import type { NetworkInput } from "./network.dto";
import { networkService } from "./network.service";

export const useNetworks = (page: number) => {
  const invalidate = [queryKeys.networks];
  return {
    list: useQuery({
      queryKey: [...queryKeys.networks, "page", page],
      queryFn: () => networkService.page({ deleted: false }, page),
      ...pagedQuery,
    }),
    create: useApiMutation({
      mutationFn: (input: NetworkInput) => networkService.create(input),
      success: "Network added.",
      invalidate,
    }),
    update: useApiMutation({
      mutationFn: ({ id, input }: { id: string; input: NetworkInput }) =>
        networkService.update(id, input),
      success: "Network renamed.",
      invalidate,
    }),
  };
};

export const useNetworkOptions = () =>
  useQuery({
    queryKey: [...queryKeys.networks, "options"],
    queryFn: () => networkService.options(),
    staleTime: 5 * 60_000,
  });
