import { z } from "zod";

// Отдельная схема даты рождения: строка должна быть датой и не может быть датой из будущего.
const birthDateSchema = z
  .string()
  .trim()
  .refine((value) => !Number.isNaN(Date.parse(value)), "Birth date must be a valid date")
  .transform((value) => new Date(value))
  .refine((date) => date <= new Date(), "Birth date cannot be in the future");

// Схема регистрации описывает тело POST /api/auth/register.
export const registerSchema = z.object({
  body: z.object({
    fullName: z.string().trim().min(2).max(150),
    birthDate: birthDateSchema,
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(8).max(128),
  }),
});

// Схема логина описывает тело POST /api/auth/login.
export const loginSchema = z.object({
  body: z.object({
    email: z.string().trim().email().toLowerCase(),
    password: z.string().min(1).max(128),
  }),
});

// Эти типы выводятся из Zod-схем, поэтому сервис получает уже согласованные с валидацией данные.
export type RegisterInput = z.infer<typeof registerSchema>["body"];
export type LoginInput = z.infer<typeof loginSchema>["body"];
