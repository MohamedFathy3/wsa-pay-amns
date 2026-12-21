import { z } from "zod";

export const loginDto = z.object({
  email: z.string().trim().pipe(z.email("Enter a valid email address")),
  password: z.string().min(1, "Enter your password"),
});

export const loginForm = loginDto.extend({ remember: z.boolean() });
export type LoginForm = z.infer<typeof loginForm>;
