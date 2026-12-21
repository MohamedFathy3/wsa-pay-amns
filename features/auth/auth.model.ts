import { rawRecord, text } from "@/shared/api/fields";

export const adminIdentityModel = rawRecord.transform(row => ({
  id: text(row.id),
  name: text(row.name) || "Administrator",
  email: text(row.email),
  role: "Administrator",
}));
