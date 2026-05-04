import "dotenv/config";

import { z } from "zod";

// Схема описывает обязательные переменные окружения и приводит PORT из строки к числу.
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  DATABASE_URL: z.string().min(1),
  PORT: z.coerce.number().int().positive().default(3000),
  JWT_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("1d"),
});

const parsedEnv = envSchema.safeParse(process.env);

// Приложение не стартует с некорректной конфигурацией, чтобы ошибка была видна сразу.
if (!parsedEnv.success) {
  throw new Error(`Invalid environment variables: ${z.prettifyError(parsedEnv.error)}`);
}

// В остальных файлах используется уже проверенный и типизированный объект env.
export const env = parsedEnv.data;
