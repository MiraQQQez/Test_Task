import type { RequestHandler } from "express";

import { HttpError } from "../../shared/errors/http-error";
import { userService } from "./user.service";

// Достает пользователя из req. Если authenticate не сработал, запрос считается неавторизованным.
const getRequestUser = (req: Parameters<RequestHandler>[0]) => {
  if (!req.user) {
    throw new HttpError(401, "User is not authorized");
  }

  return req.user;
};

// Достает id из URL. Дополнительная проверка нужна из-за широкого типа req.params в Express.
const getUserIdParam = (req: Parameters<RequestHandler>[0]) => {
  const id = req.params.id;

  if (typeof id !== "string") {
    throw new HttpError(400, "Invalid user id");
  }

  return id;
};

// Контроллер пользователей связывает HTTP-запросы с методами userService.
export const userController = {
  // GET /api/users/:id
  getById: (async (req, res) => {
    const user = await userService.getById(getRequestUser(req), getUserIdParam(req));
    res.json({ user });
  }) satisfies RequestHandler,

  // GET /api/users
  getAll: (async (_req, res) => {
    const users = await userService.getAll();
    res.json({ users });
  }) satisfies RequestHandler,

  // PATCH /api/users/:id/block
  block: (async (req, res) => {
    const user = await userService.block(getRequestUser(req), getUserIdParam(req));
    res.json({ user });
  }) satisfies RequestHandler,
};
