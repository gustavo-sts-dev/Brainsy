import z from "zod";

const getMeResponse = z.object({
  status: z.literal("ok"),
  data: z.object({
    username: z.string(),
    name: z.string(),
    email: z.string(),
    streak: z.number(),
  }),
});

const updateMeResponse = z.object({
  status: z.literal("ok"),
  data: z.object({
    username: z.string(),
    name: z.string(),
    email: z.string(),
    streak: z.number(),
  }),
});

const updateMeBody = z.object({
  status: z.literal("ok"),
  data: z
    .object({
      username: z.string(),
      name: z.string(),
      email: z.string(),
      streak: z.number(),
    })
    .optional(),
});

export {
  getMeResponse,
  updateMeBody,
  updateMeResponse,
}