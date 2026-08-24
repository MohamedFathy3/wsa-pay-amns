/* Status pill: semantic visual state from a generic API status value. */
import { statusClass } from "@/lib/format";
export function CompactStatus({ value }: { value: unknown }) { return <span className={`status-pill ${statusClass(value)}`}>{String(value ?? "Unknown")}</span>; }
