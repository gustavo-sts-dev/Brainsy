import { z } from "zod";

const email = z.string().trim().toLowerCase().pipe(z.email().max(128));

const password = z.string().min(8).max(128);

export const registerBodySchema = z.object({
  name: z.string().trim().min(2).max(100),
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,30}$/, "Use 3-30 letras, números ou _."),
  email,
  password,
});

export const loginBodySchema = z.object({ email, password });

export const authResponseSchema = z.object({
  status: z.literal("ok"),
  data: z.object({
    user: z.object({
      name: z.string(),
      username: z.string(),
      email: z.string(),
      streak: z.number()
    }),
  }),
});

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
