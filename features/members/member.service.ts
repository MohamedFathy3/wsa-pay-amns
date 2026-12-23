import { BaseService } from "@/shared/api/base-service";
import { toDto, toFormData } from "@/shared/api/dto";
import { asRecord, asRecords } from "@/shared/api/fields";
import { httpClient } from "@/shared/api/http-client";
import type { MemberStatus } from "@/shared/config/app.config";
import {
  createMemberDto,
  createSubAccountDto,
  deleteMembersDto,
  updateMemberDto,
  memberStatusDto,
  resetPasswordDto,
  type CreateMemberInput,
  type CreateSubAccount,
  type UpdateMemberInput,
} from "./member.dto";
import { memberModel } from "./member.model";

class MemberService extends BaseService {
  private readonly path = "/api/members/index";

  /** This endpoint has a fixed page size of 10 and ignores every filter. */
  page(page: number) {
    return this.list(this.path, memberModel, {}, page);
  }

  /** Used for searching, because the endpoint cannot search. */
  all() {
    return this.listAll(this.path, memberModel);
  }

  async activeCount() {
    const payload = await this.http.request("POST", "/api/users/statuses");
    return asRecords(asRecord(payload).data)
      .filter(row => row.status === "approved")
      .reduce((sum, row) => sum + Number(row.total ?? 0), 0);
  }

  emailNewPassword(id: string) {
    const dto = toDto(resetPasswordDto, { user_id: id });
    return this.http.request("POST", "/api/email-reset-password", dto);
  }

  get(id: string) {
    return this.one(`/api/members/${this.id(id)}`, memberModel);
  }

  create(input: CreateMemberInput) {
    const dto = toFormData(toDto(createMemberDto, input));
    return this.http.request("POST", "/api/application-form", dto);
  }

  /** Blank fields are sent too, so clearing a field clears it in the API. */
  update(id: string, input: UpdateMemberInput) {
    const form = toFormData(toDto(updateMemberDto, input), { keepEmpty: true });
    form.set("_method", "PATCH");
    return this.http.request("POST", `/api/members/${this.id(id)}`, form);
  }

  /**
   * DELETE /api/members/delete with { ids } — soft delete: the member is
   * hidden; wallets and ledger rows are kept.
   */
  remove(id: string) {
    const dto = toDto(deleteMembersDto, { ids: [Number(id)] });
    return this.http.request("DELETE", "/api/members/delete", dto);
  }

  setStatus(id: string, status: MemberStatus) {
    const dto = toDto(memberStatusDto, { status });
    return this.http.request("POST", `/api/members/${this.id(id)}/status`, dto);
  }

  addSubAccount(id: string, input: CreateSubAccount) {
    const dto = toDto(createSubAccountDto, input);
    const path = `/api/members/${this.id(id)}/sub-accounts`;
    return this.http.request("POST", path, dto);
  }
}

export const memberService = new MemberService(httpClient);
