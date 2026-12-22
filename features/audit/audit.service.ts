import { BaseService } from "@/shared/api/base-service";
import { httpClient } from "@/shared/api/http-client";
import { auditModel } from "./audit.model";

export type AuditFilters = { subject_type: string; from: string; to: string };

class AuditService extends BaseService {
  page(filters: AuditFilters, page: number) {
    return this.list("/api/activity-log/index", auditModel, { filters }, page);
  }
}

export const auditService = new AuditService(httpClient);
