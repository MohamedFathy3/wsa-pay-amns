import { useQuery, useQueryClient, queryOptions } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import { useApiMutation } from "@/shared/api/use-api-mutation";
import type { MemberStatus } from "@/shared/config/app.config";
import { pagedQuery } from "@/shared/providers/query-provider";
import type {
  CreateMemberInput,
  CreateSubAccount,
  UpdateMemberInput,
} from "./member.dto";
import { memberService } from "./member.service";

const memberQuery = (id: string) =>
  queryOptions({
    queryKey: queryKeys.member(id),
    queryFn: () => memberService.get(id),
  });

export const useMembers = (page: number, enabled: boolean) =>
  useQuery({
    queryKey: [...queryKeys.members, "page", page],
    queryFn: () => memberService.page(page),
    enabled,
    ...pagedQuery,
  });

/**
 * Searches name, ID and emails, and filters by network, across the member
 * list loaded once (the endpoint ignores filters).
 */
export const useMemberSearch = (search: string, networkId = "") =>
  useQuery({
    queryKey: [...queryKeys.members, "all"],
    queryFn: () => memberService.all(),
    enabled: search !== "" || networkId !== "",
    select: ({ rows, ...rest }) => {
      const term = search.toLowerCase();
      const id = term.replace(/^(lnf-|#)/, "");
      return {
        ...rest,
        loaded: rows.length,
        rows: rows.filter(
          row =>
            (!networkId || row.network?.id === networkId) &&
            (!term ||
              row.id === id ||
              [
                row.name,
                row.companyName,
                row.companyEmail,
                row.loginEmail,
              ].some(value => value.toLowerCase().includes(term)))
        ),
      };
    },
  });

export const useActiveMembers = () =>
  useQuery({
    queryKey: [...queryKeys.members, "active-count"],
    queryFn: () => memberService.activeCount(),
  });

export const useMember = (id: string) => useQuery(memberQuery(id));

/** Loads a member while the pointer is on its link, so the page opens at once. */
export function usePrefetchMember() {
  const client = useQueryClient();
  return (id: string) => void client.prefetchQuery(memberQuery(id));
}

export const useCreateMember = () =>
  useApiMutation({
    mutationFn: (input: CreateMemberInput) => memberService.create(input),
    success: "Member created.",
    invalidate: [queryKeys.members, queryKeys.wallets],
  });

export const useUpdateMember = (id: string) =>
  useApiMutation({
    mutationFn: (input: UpdateMemberInput) => memberService.update(id, input),
    success: "Member updated.",
    invalidate: [queryKeys.members, queryKeys.member(id)],
  });

export const useDeleteMember = () =>
  useApiMutation({
    mutationFn: (id: string) => memberService.remove(id),
    success: "Member deleted.",
    invalidate: [queryKeys.members],
  });

export const useMemberStatus = (id: string) =>
  useApiMutation({
    mutationFn: (status: MemberStatus) => memberService.setStatus(id, status),
    success: "Member status updated.",
    invalidate: [queryKeys.members],
  });

export const useAddSubAccount = (id: string) =>
  useApiMutation({
    mutationFn: (input: CreateSubAccount) =>
      memberService.addSubAccount(id, input),
    success: "Company user added.",
    invalidate: [queryKeys.members],
  });

export const useEmailNewPassword = () =>
  useApiMutation({
    mutationFn: (id: string) => memberService.emailNewPassword(id),
    success: "New password sent by email.",
    invalidate: [],
  });

export const useApproveSubAccount = () =>
  useApiMutation({
    mutationFn: (id: string) => memberService.setStatus(id, "approved"),
    success: "Sign-in approved.",
    invalidate: [queryKeys.members],
  });
