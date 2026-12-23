import { z } from "zod";
import { appConfig } from "@/shared/config/app.config";

const optional = z.string().trim();
const phone = optional.max(20, "Use up to 20 characters");
const required = (label: string) => z.string().trim().min(1, `Enter ${label}`);
const email = z.string().trim().pipe(z.email("Enter a valid email address"));

/**
 * POST /api/application-form
 * `balance` and `currency` are left out on purpose: the backend would insert
 * them into `users`, which has no such columns. Open a wallet instead.
 */
export const createMemberDto = z.object({
  name: required("the company name"),
  display_name: optional,
  email_company: email,
  email,
  password: z.union([
    z.literal(""),
    z.string().min(6, "Use at least 6 characters"),
  ]),
  phone,
  fax: phone,
  address_one: optional,
  address_two: optional,
  city: optional,
  state: optional,
  postal_code: optional.max(20, "Use up to 20 characters"),
  country_id: optional,
  network_id: optional,
  status: z.enum(appConfig.memberStatuses),
  first_name_administrator: optional,
  middle_name_administrator: optional,
  last_name_administrator: optional,
  mobile_administrator: optional,
  phone_administrator: optional,
  logo: z
    .instanceof(File)
    .refine(file => file.type.startsWith("image/"), "Choose an image file")
    .refine(file => file.size <= 2 * 1024 * 1024, "Use an image up to 2 MB")
    .optional(),
});
export type CreateMemberInput = z.input<typeof createMemberDto>;
export type CreateMember = z.output<typeof createMemberDto>;

/**
 * PATCH /api/members/{id} (sent as POST + _method=PATCH so a logo can travel).
 * Password and status are left out: they have their own actions.
 */
export const updateMemberDto = createMemberDto.omit({
  password: true,
  status: true,
});
export type UpdateMemberInput = z.input<typeof updateMemberDto>;

/** POST /api/members/{id}/status */
export const memberStatusDto = z.object({
  status: z.enum(appConfig.memberStatuses),
});

/** POST /api/members/{id}/sub-accounts */
export const createSubAccountDto = z.object({
  name: required("a name"),
  display_name: optional,
  email,
  phone: z.union([
    z.literal(""),
    z.string().trim().min(6, "Use at least 6 digits"),
  ]),
});
export type CreateSubAccount = z.infer<typeof createSubAccountDto>;

/** POST /api/email-reset-password */
export const resetPasswordDto = z.object({
  user_id: z.string().regex(/^\d+$/).transform(Number),
});

/** DELETE /api/members/delete — the API reads the ids from the body. */
export const deleteMembersDto = z.object({
  ids: z.array(z.number().int().positive()).min(1),
});
