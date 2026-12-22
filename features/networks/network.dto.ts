import { z } from "zod";

const logo = z
  .instanceof(File)
  .refine(file => file.type.startsWith("image/"), "Choose an image file")
  .refine(file => file.size <= 2 * 1024 * 1024, "Use an image up to 2 MB")
  .optional();

/** POST /api/network, and POST /api/network/{id} with _method=PATCH. */
export const networkDto = z.object({
  name: z.string().trim().min(1, "Enter the network name").max(255),
  active: z.boolean(),
  logo,
  remove_logo: z.boolean().optional(),
});
export type NetworkInput = z.input<typeof networkDto>;

/** POST /api/members/{id}/network */
export const memberNetworkDto = z.object({
  network_id: z
    .string()
    .regex(/^\d*$/)
    .transform(value => (value ? Number(value) : null)),
});
