import { useQuery } from "@tanstack/react-query";
import { queryKeys } from "@/shared/api/query-keys";
import { pagedQuery } from "@/shared/providers/query-provider";
import { auditService, type AuditFilters } from "./audit.service";

export const useAuditLog = (filters: AuditFilters, page: number) =>
  useQuery({
    queryKey: [...queryKeys.audit, filters, page],
    queryFn: () => auditService.page(filters, page),
    ...pagedQuery,
  });
