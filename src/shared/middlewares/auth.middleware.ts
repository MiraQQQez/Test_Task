import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";

import { env } from "../config/env";
import { HttpError } from "../errors/http-error";
import { prisma } from "../lib/prisma";

// Данные, которые мы кладем в JWT при логине и достаем при проверке токена.
type JwtPayload = {
  sub: string;
  role: "admin" | "user";
};

// Проверяет JWT, находит пользователя в БД и добавляет его id/role в req.user.
export const authenticate: RequestHandler = async (req, _res, next) => {
  // API ожидает токен в стандартном формате: Authorization: Bearer <token>.
  const authorizationHeader = req.header("authorization");
  const token = authorizationHeader?.startsWith("Bearer ")
    ? authorizationHeader.slice("Bearer ".length)
    : undefined;

  if (!token) {
    next(new HttpError(401, "Authorization token is required"));
    return;
  }

  try {
    // sub хранит id пользователя. Секрет берется из переменных окружения.
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;
    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, role: true, isActive: true },
    });

    if (!user || !user.isActive) {
      next(new HttpError(401, "User is not authorized"));
      return;
    }

    // После этого контроллеры и сервисы знают, кто делает запрос.
    req.user = {
      id: user.id,
      role: user.role,
    };

    next();
  } catch {
    next(new HttpError(401, "Invalid authorization token"));
  }
};

// Отдельная проверка роли администратора для роутов, доступных только admin.
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== "admin") {
    next(new HttpError(403, "Admin role is required"));
    return;
  }

  next();
};
