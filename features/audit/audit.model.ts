import type { z } from "zod";
import { asRecord, rawRecord, text } from "@/shared/api/fields";

const LABELS: Record<string, string> = {
  created: "Created",
  updated: "Updated",
  deleted: "Deleted",
  restored: "Restored",
};

/** One spatie activity_log row as served by /api/activity-log/index. */
export const auditModel = rawRecord.transform(row => {
  const changes = asRecord(row.changes);
  const after = asRecord(changes.attributes);
  const before = asRecord(changes.old);
  const fields = Object.keys(after).filter(
    key => !["updated_at", "created_at"].includes(key)
  );
  return {
    id: text(row.id),
    action: LABELS[text(row.event)] ?? (text(row.description) || "Activity"),
    subject: [
      text(row.subject_type),
      row.subject_id ? `#${text(row.subject_id)}` : "",
    ]
      .filter(Boolean)
      .join(" "),
    actor:
      text(row.causer_name) ||
      (row.causer_type ? text(row.causer_type) : "System"),
    createdAt: text(row.created_at),
    changes: fields.map(field => ({
      field,
      before: text(before[field]),
      after: text(after[field]),
    })),
  };
});
export type AuditEntry = z.output<typeof auditModel>;
