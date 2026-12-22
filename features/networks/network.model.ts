import type { z } from "zod";
import { asRecord, flag, rawRecord, text } from "@/shared/api/fields";

export const networkModel = rawRecord.transform(row => ({
  id: text(row.id),
  name: text(row.name) || "Unnamed network",
  logo: text(row.logo),
  active: row.active === undefined ? true : flag(row.active),
  members: row.members_count === undefined ? null : Number(row.members_count),
}));
export type Network = z.output<typeof networkModel>;

/** The `network` object nested in member responses; null when none. */
export function networkOf(value: unknown): Network | null {
  const row = asRecord(value);
  return row.id ? networkModel.parse(row) : null;
}
