import { z } from "zod";

// Общая схема для роутов, где в URL есть id пользователя.
export const userIdParamsSchema = z.object({
  params: z.object({
    id: z.string().uuid(),
  }),
});
