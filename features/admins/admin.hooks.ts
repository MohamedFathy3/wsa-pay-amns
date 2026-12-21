import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import { useApiMutation } from "@/shared/api/use-api-mutation";
import { useCrud } from "@/shared/api/use-crud";
import { adminService, roleService } from "./admin.service";

export const useAdmins = (view: { page: number; deleted: boolean }) =>
  useCrud(adminService, queryKeys.admins, view);

export const useRoles = () =>
  useQuery({ queryKey: queryKeys.roles, queryFn: () => roleService.all() });

export const useAssignRole = () =>
  useApiMutation({
    mutationFn: (input: { adminId: string; roleId: string }) =>
      roleService.assign(input.adminId, input.roleId),
    success: "Role assigned.",
    invalidate: [queryKeys.admins],
  });
