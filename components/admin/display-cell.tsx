/* Table cell renderer: safe display rules for generic API values. */
import type { ReactNode } from "react";
import { formatDate } from "@/lib/format";
export function displayCell(value: unknown, key: string): ReactNode { if (value === null || value === undefined || value === "") return "—"; if (key === "flag" && typeof value === "string") return <span className="country-flag-cell"><img src={value} alt="" /> Country flag</span>; if (key.toLowerCase().includes("date") || key === "created_at" || key === "updated_at") return formatDate(value); if (typeof value === "boolean") return value ? "Yes" : "No"; if (typeof value === "object") return "View data"; return String(value); }
