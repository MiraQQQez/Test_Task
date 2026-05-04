import type { RequestHandler } from "express";
import type { z } from "zod";

// Универсальный middleware для проверки req.body, req.params и req.query через Zod-схемы.
export const validate =
  (schema: z.ZodType): RequestHandler =>
  (req, _res, next) => {
    // В схему передается весь набор входных данных запроса, чтобы каждый роут сам описывал нужные поля.
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    });

    if (!result.success) {
      next(result.error);
      return;
    }

    // body перезаписывается валидированным значением, потому что Zod может нормализовать email или дату.
    const data = result.data as {
      body?: unknown;
    };

    req.body = data.body ?? req.body;
    next();
  };
