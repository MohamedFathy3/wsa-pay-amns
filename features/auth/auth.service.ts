import { BaseService } from "@/shared/api/base-service";
import { toDto, toFormData } from "@/shared/api/dto";
import { asRecord, text } from "@/shared/api/fields";
import { httpClient } from "@/shared/api/http-client";
import { loginDto, type LoginForm } from "./auth.dto";
import { adminIdentityModel } from "./auth.model";

class AuthService extends BaseService {
  async login({ email, password }: Pick<LoginForm, "email" | "password">) {
    const dto = toFormData(toDto(loginDto, { email, password }));
    const payload = asRecord(
      await this.http.request("POST", "/api/admin/login", dto)
    );
    const token = text(payload.token);
    if (!token || !payload.data)
      throw new Error(
        text(payload.message) || "The server did not return a valid session."
      );
    return { token, admin: adminIdentityModel.parse(payload.data) };
  }

  current() {
    return this.one("/api/admin/details", adminIdentityModel);
  }

  logout() {
    return this.http.request("POST", "/api/admin/logout");
  }
}

export const authService = new AuthService(httpClient);
