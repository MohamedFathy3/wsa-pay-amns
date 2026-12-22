import type { z } from "zod";
import { BaseService } from "@/shared/api/base-service";
import { flag, rawRecord, text } from "@/shared/api/fields";
import { httpClient } from "@/shared/api/http-client";
import { parsePage } from "@/shared/api/list";

const countryModel = rawRecord.transform(row => ({
  id: text(row.id),
  name: text(row.name),
  code: text(row.code),
  flag: text(row.flag),
  active: flag(row.active),
}));
export type Country = z.output<typeof countryModel>;

class CountryService extends BaseService {
  private readonly path = "/api/country";

  page(search: string, page: number) {
    const query = { filters: { name: search } };
    return this.list(`${this.path}/index`, countryModel, query, page);
  }

  /** Active countries only, in one request. */
  async options() {
    const payload = await this.http.request("GET", "/api/fetch-countries");
    return parsePage(payload, countryModel).rows.sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }

  /** The backend flips the current value; it does not accept a target value. */
  toggleActive(id: string) {
    return this.http.request("PUT", `${this.path}/${this.id(id)}/active`);
  }
}

export const countryService = new CountryService(httpClient);
