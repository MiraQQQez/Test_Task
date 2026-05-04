import type { RequestHandler } from "express";

import { authService } from "./auth.service";

// Контроллер отвечает только за HTTP-уровень: берет req, вызывает сервис и формирует response.
export const authController = {
  // POST /api/auth/register
  register: (async (req, res) => {
    const user = await authService.register(req.body);
    res.status(201).json({ user });
  }) satisfies RequestHandler,

  // POST /api/auth/login
  login: (async (req, res) => {
    const result = await authService.login(req.body);
    res.json(result);
  }) satisfies RequestHandler,
};
