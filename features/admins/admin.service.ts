import { z } from "zod";
import { BaseService, CrudService } from "@/shared/api/base-service";
import { toDto } from "@/shared/api/dto";
import { asRecord, rawRecord, text } from "@/shared/api/fields";
import { httpClient } from "@/shared/api/http-client";
import { assignRoleDto, createAdminDto, updateAdminDto } from "./admin.dto";

const adminModel = rawRecord.transform(row => ({
  id: text(row.id),
  name: text(row.name),
  email: text(row.email),
}));
export type Admin = z.output<typeof adminModel>;

class AdminService extends CrudService<
  Admin,
  typeof createAdminDto,
  typeof updateAdminDto
> {
  protected readonly basePath = "/api/admin";
  protected readonly model = adminModel;
  protected readonly createDto = createAdminDto;
  protected readonly updateDto = updateAdminDto;

  /**
   * The create endpoint stores the password unhashed, and the login then
   * accepts any password for that account. The update endpoint hashes it, so
   * the password is saved again right away. Remove once the backend hashes it.
   */
  override async create(input: z.input<typeof createAdminDto>) {
    const payload = asRecord(await super.create(input));
    const id = text(asRecord(payload.data).id);
    try {
      return await this.update(id, input);
    } catch {
      throw new Error(
        "The administrator was added but the password is not protected yet. Open Edit on that account and save the password again now."
      );
    }
  }
}

const roleModel = rawRecord.transform(row => ({
  id: text(row.id),
  name: text(row.name),
  permissions: z.array(z.string()).catch([]).parse(row.permissions),
}));
export type Role = z.output<typeof roleModel>;

class RoleService extends BaseService {
  async all() {
    const query = { perPage: 100 };
    return (await this.list("/api/roles/index", roleModel, query)).rows;
  }

  assign(adminId: string, roleId: string) {
    const dto = toDto(assignRoleDto, { role_id: roleId });
    const path = `/api/admins/${this.id(adminId)}/assign-role`;
    return this.http.request("POST", path, dto);
  }
}

export const adminService = new AdminService(httpClient);
export const roleService = new RoleService(httpClient);
