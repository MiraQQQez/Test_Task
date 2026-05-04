import { Router } from "express";

import { authenticate, requireAdmin } from "../../shared/middlewares/auth.middleware";
import { validate } from "../../shared/middlewares/validate.middleware";
import { userController } from "./user.controller";
import { userIdParamsSchema } from "./user.schemas";

// Роутер модуля users описывает endpoint для чтения и блокировки пользователей.
export const userRoutes = Router();

// Все роуты ниже требуют авторизации.
userRoutes.use(authenticate);

// Список пользователей доступен только admin.
userRoutes.get("/", requireAdmin, userController.getAll);
// По id пользователя может получить admin или сам пользователь; это правило проверяет сервис.
userRoutes.get("/:id", validate(userIdParamsSchema), userController.getById);
// Блокировать может admin или сам пользователь.
userRoutes.patch("/:id/block", validate(userIdParamsSchema), userController.block);
