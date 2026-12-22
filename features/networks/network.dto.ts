import { z } from "zod";

/** POST /api/network and PATCH /api/network/{id} */
export const networkDto = z.object({
  name: z.string().trim().min(1, "Enter the network name").max(255),
});
export type NetworkInput = z.input<typeof networkDto>;
