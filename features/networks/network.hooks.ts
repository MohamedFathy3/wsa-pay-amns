import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import { useApiMutation } from "@/shared/api/use-api-mutation";
import { useCrud } from "@/shared/api/use-crud";
import { networkService } from "./network.service";

export const useNetworks = (view: { page: number; deleted: boolean }) =>
  useCrud(networkService, queryKeys.networks, view);

export const useNetworkOptions = () =>
  useQuery({
    queryKey: [...queryKeys.networks, "options"],
    queryFn: () => networkService.options(),
    staleTime: 5 * 60_000,
  });

export const useMemberNetwork = (memberId: string) =>
  useApiMutation({
    mutationFn: (networkId: string) =>
      networkService.setMemberNetwork(memberId, networkId),
    success: "Network updated.",
    invalidate: [queryKeys.members, queryKeys.networks],
  });
