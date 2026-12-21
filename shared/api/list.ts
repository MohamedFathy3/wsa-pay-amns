import { z } from "zod";
import { appConfig } from "@/shared/config/app.config";
import { asRecord, asRecords } from "./fields";

/** Body of every Laravel `/index` endpoint. */
export const listQueryDto = z.object({
  filters: z
    .record(z.string(), z.union([z.string(), z.boolean()]))
    .default({})
    .transform(filters =>
      Object.fromEntries(
        Object.entries(filters).filter(([, value]) => value !== "")
      )
    ),
  orderBy: z.string().default("id"),
  orderByDirection: z.enum(["asc", "desc"]).default("desc"),
  perPage: z.number().int().positive().default(appConfig.api.pageSize),
  paginate: z.union([z.literal(0), z.literal(1)]).default(1),
  deleted: z.boolean().default(false),
});

export type ListQuery = z.input<typeof listQueryDto>;

export type Page<T> = {
  rows: T[];
  page: number;
  lastPage: number;
  total: number;
};

export type Collection<T> = { rows: T[]; total: number; complete: boolean };

const positive = (value: unknown, fallback: number) => {
  const number = Number(value);
  return Number.isFinite(number) && number > 0 ? number : fallback;
};

/** Reads Laravel resources ({data, meta}) and raw paginators ({data: {data}}). */
export function parsePage<T>(payload: unknown, model: z.ZodType<T>): Page<T> {
  const envelope = asRecord(payload);
  const data = envelope.data ?? payload;
  const nested = asRecord(data);
  const list = Array.isArray(data) ? data : nested.data;
  if (!Array.isArray(list))
    throw new Error("The server returned a list in an unexpected format.");
  const rows = asRecords(list).map(row => model.parse(row));
  const meta = { ...nested, ...asRecord(envelope.meta) };
  return {
    rows,
    page: positive(meta.current_page, 1),
    lastPage: positive(meta.last_page, 1),
    total: positive(meta.total, rows.length),
  };
}
