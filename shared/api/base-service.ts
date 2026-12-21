import { z } from "zod";
import { appConfig } from "@/shared/config/app.config";
import { toDto, type Dto } from "./dto";
import { asRecord } from "./fields";
import type { HttpTransport } from "./http-client";
import {
  listQueryDto,
  parsePage,
  type Collection,
  type ListQuery,
  type Page,
} from "./list";

const idDto = z.string().min(1, "Record id is missing");

/** Parent of every service: list reading, validated sending, safe ids. */
export abstract class BaseService {
  constructor(protected readonly http: HttpTransport) {}

  /** Ids are encoded so they cannot change the request path. */
  protected id(value: string): string {
    return encodeURIComponent(idDto.parse(value));
  }

  protected async list<T>(
    path: string,
    model: z.ZodType<T>,
    query: ListQuery = {},
    page = 1
  ): Promise<Page<T>> {
    const url = page > 1 ? `${path}?page=${page}` : path;
    const payload = await this.http.request(
      "POST",
      url,
      toDto(listQueryDto, query)
    );
    return parsePage(payload, model);
  }

  /** Reads all pages (up to the configured cap), four at a time. */
  protected async listAll<T>(
    path: string,
    model: z.ZodType<T>,
    query: ListQuery = {}
  ): Promise<Collection<T>> {
    const { bulkPageSize, maxBulkPages } = appConfig.api;
    const body = { ...query, perPage: bulkPageSize };
    const first = await this.list(path, model, body);
    const last = Math.min(first.lastPage, maxBulkPages);
    const rows = [...first.rows];
    for (let start = 2; start <= last; start += 4) {
      const pages = Array.from(
        { length: Math.min(4, last - start + 1) },
        (_, index) => this.list(path, model, body, start + index)
      );
      for (const page of await Promise.all(pages)) rows.push(...page.rows);
    }
    return {
      rows,
      total: first.total,
      complete: first.lastPage <= maxBulkPages,
    };
  }

  protected async one<T>(path: string, model: z.ZodType<T>): Promise<T> {
    const payload = await this.http.request("GET", path);
    return model.parse(asRecord(asRecord(payload).data));
  }
}

/** Numeric ids are sent as numbers, the way the API returns them. */
const rowIdDto = idDto.transform(id => (/^\d+$/.test(id) ? Number(id) : id));
const idsDto = z.object({ ids: z.array(rowIdDto).min(1) });

/** Adds the shared create/update/delete/restore contract. */
export abstract class CrudService<
  Model,
  Create extends z.ZodType,
  Update extends z.ZodType,
> extends BaseService {
  protected abstract readonly basePath: string;
  protected abstract readonly model: z.ZodType<Model>;
  protected abstract readonly createDto: Create;
  protected abstract readonly updateDto: Update;

  /** Override to change how a DTO is encoded, e.g. multipart uploads. */
  protected encode(dto: Dto): Dto {
    return dto;
  }

  page(query: ListQuery, page: number) {
    return this.list(`${this.basePath}/index`, this.model, query, page);
  }

  create(input: z.input<Create>) {
    const dto = toDto(this.createDto, input);
    return this.http.request("POST", this.basePath, this.encode(dto));
  }

  update(id: string, input: z.input<Update>) {
    const dto = toDto(this.updateDto, input);
    const path = `${this.basePath}/${this.id(id)}`;
    return this.http.request("PATCH", path, this.encode(dto));
  }

  remove(id: string) {
    const dto = toDto(idsDto, { ids: [id] });
    return this.http.request("DELETE", `${this.basePath}/delete`, dto);
  }

  restore(id: string) {
    const dto = toDto(idsDto, { ids: [id] });
    return this.http.request("POST", `${this.basePath}/restore`, dto);
  }

  forceRemove(id: string) {
    const dto = toDto(idsDto, { ids: [id] });
    return this.http.request("DELETE", `${this.basePath}/force-delete`, dto);
  }
}
