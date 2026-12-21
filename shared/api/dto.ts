import { z } from "zod";

declare const validated: unique symbol;

/** A payload that has passed a Zod schema. HttpClient accepts nothing else. */
export type Dto<T = unknown> = T & { readonly [validated]: true };

/** The only way to create a Dto: parse it. Throws ZodError before any request. */
export function toDto<S extends z.ZodType>(
  schema: S,
  input: z.input<S>
): Dto<z.output<S>> {
  return schema.parse(input) as Dto<z.output<S>>;
}

/** Multipart version of a validated DTO, for endpoints that accept files. */
export function toFormData(dto: Dto<Record<string, unknown>>): Dto<FormData> {
  const form = new FormData();
  for (const [key, value] of Object.entries(dto)) {
    if (value === undefined || value === null || value === "") continue;
    if (value instanceof File) form.set(key, value);
    else if (typeof value === "boolean") form.set(key, value ? "1" : "0");
    else form.set(key, String(value));
  }
  return form as Dto<FormData>;
}
