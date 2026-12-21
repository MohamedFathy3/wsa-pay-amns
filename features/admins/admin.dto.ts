import { z } from "zod";

const base = {
  name: z.string().trim().min(1, "Enter a name"),
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
};
const password = z.string().min(8, "Use at least 8 characters");

/** POST /api/admin */
export const createAdminDto = z.object({ ...base, password });

/** PATCH /api/admin/{id}; an empty password keeps the current one. */
export const updateAdminDto = z.object({
  ...base,
  password: z
    .union([z.literal(""), password])
    .transform(value => value || undefined),
});
export type AdminInput = z.input<typeof updateAdminDto>;

/** POST /api/admins/{id}/assign-role */
export const assignRoleDto = z.object({
  role_id: z.string().regex(/^\d+$/, "Choose a role").transform(Number),
});
