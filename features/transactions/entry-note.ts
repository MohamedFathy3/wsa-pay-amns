import type { z } from "zod";
import type { entryForm } from "@/features/wallets/wallet.dto";

type Note = Pick<
  z.output<typeof entryForm>,
  "reference" | "confirmedDate" | "note"
>;

const pattern = /^Ref: ([^|]+) \| Confirmed: (\d{4}-\d{2}-\d{2}) \| ([\s\S]*)$/;

/**
 * The wallet endpoint has one free-text field and nothing for a bank reference
 * or date, so both are kept inside `description` in a fixed, readable format.
 */
export const encodeEntryNote = ({ reference, confirmedDate, note }: Note) =>
  `Ref: ${reference} | Confirmed: ${confirmedDate} | ${note}`;

export function decodeEntryNote(description: string): Note {
  const match = pattern.exec(description);
  return match
    ? { reference: match[1], confirmedDate: match[2], note: match[3] }
    : { reference: "", confirmedDate: "", note: description };
}
