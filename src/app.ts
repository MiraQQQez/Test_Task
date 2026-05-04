import cors from "cors";
import express from "express";
import helmet from "helmet";
import path from "node:path";

import { authRoutes } from "./modules/auth/auth.routes";
import { userRoutes } from "./modules/users/user.routes";
import { errorMiddleware } from "./shared/middlewares/error.middleware";
import { notFoundMiddleware } from "./shared/middlewares/not-found.middleware";

// Здесь создается Express-приложение. В этом файле собираются общие middleware и группы роутов.
export const app = express();

// Базовые middleware для безопасности, CORS и чтения JSON-тела запросов.
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(process.cwd(), "public")));

// Служебный endpoint с описанием API. Корневой путь / теперь отдает HTML-страницу из папки public.
app.get("/api/info", (_req, res) => {
  res.json({
    service: "Users Service",
    status: "ok",
    endpoints: {
      health: "GET /health",
      register: "POST /api/auth/register",
      login: "POST /api/auth/login",
      getUserById: "GET /api/users/:id",
      getUsers: "GET /api/users",
      blockUser: "PATCH /api/users/:id/block",
    },
  });
});

// Health-check нужен для быстрой проверки, что сервер запущен и отвечает.
app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Роуты разделены по зонам ответственности: авторизация отдельно, пользователи отдельно.
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);

// Эти middleware должны идти после роутов: сначала ловим неизвестный маршрут, затем обрабатываем ошибки.
app.use(notFoundMiddleware);
app.use(errorMiddleware);
