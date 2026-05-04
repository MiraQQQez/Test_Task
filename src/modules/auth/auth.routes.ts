import { Router } from "express";

import { validate } from "../../shared/middlewares/validate.middleware";
import { authController } from "./auth.controller";
import { loginSchema, registerSchema } from "./auth.schemas";

// Роутер модуля auth описывает публичные endpoint для регистрации и авторизации.
export const authRoutes = Router();

// validate сначала проверяет входные данные, затем управление переходит в контроллер.
authRoutes.post("/register", validate(registerSchema), authController.register);
authRoutes.post("/login", validate(loginSchema), authController.login);
