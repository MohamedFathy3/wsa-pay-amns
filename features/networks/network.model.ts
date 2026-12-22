import type { z } from "zod";
import { asRecord, rawRecord, text } from "@/shared/api/fields";

/** NetworkResource: { id, name }. `logo` is read too, for when the API adds it. */
export const networkModel = rawRecord.transform(row => ({
  id: text(row.id),
  name: text(row.name) || "Unnamed network",
  logo: text(row.logo),
}));
export type Network = z.output<typeof networkModel>;

/** The `network` object nested in member responses; null when none. */
export function networkOf(value: unknown): Network | null {
  const row = asRecord(value);
  return row.id ? networkModel.parse(row) : null;
}
