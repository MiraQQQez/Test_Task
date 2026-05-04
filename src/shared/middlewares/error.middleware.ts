import type { ErrorRequestHandler } from "express";
import { ZodError } from "zod";

import { HttpError } from "../errors/http-error";

// Центральный обработчик ошибок. Все next(error) из роутов и middleware приходят сюда.
export const errorMiddleware: ErrorRequestHandler = (error, _req, res, _next) => {
  // Наши ожидаемые ошибки возвращаются клиенту с заданным HTTP-статусом.
  if (error instanceof HttpError) {
    res.status(error.statusCode).json({
      message: error.message,
      details: error.details,
    });
    return;
  }

  // Ошибки Zod означают, что тело, параметры или query запроса не прошли валидацию.
  if (error instanceof ZodError) {
    res.status(400).json({
      message: "Validation error",
      details: error.flatten(),
    });
    return;
  }

  console.error(error);

  // Неожиданные ошибки не раскрываем клиенту целиком, чтобы не отдавать внутренние детали приложения.
  res.status(500).json({
    message: "Internal server error",
  });
};
