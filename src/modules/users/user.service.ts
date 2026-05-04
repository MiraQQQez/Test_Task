import { HttpError } from "../../shared/errors/http-error";
import { prisma } from "../../shared/lib/prisma";
import { toPublicUser } from "./user.mapper";

// Минимальная информация о пользователе, который делает текущий запрос.
type RequestUser = {
  id: string;
  role: "admin" | "user";
};

// Общее правило доступа: админ может работать с любым пользователем, обычный пользователь только с собой.
const ensureAdminOrSelf = (requestUser: RequestUser, targetUserId: string) => {
  if (requestUser.role !== "admin" && requestUser.id !== targetUserId) {
    throw new HttpError(403, "You can access only your own user");
  }
};

// Сервис содержит бизнес-логику пользователей и работает с базой данных через Prisma.
export const userService = {
  // Получение пользователя по id. Доступ разрешен админу или самому пользователю.
  async getById(requestUser: RequestUser, id: string) {
    ensureAdminOrSelf(requestUser, id);

    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new HttpError(404, "User not found");
    }

    return toPublicUser(user);
  },

  // Получение списка пользователей доступно только админу, поэтому проверка роли стоит на уровне routes.
  async getAll() {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: "desc" },
    });

    return users.map(toPublicUser);
  },

  // Блокировка переводит пользователя в неактивное состояние.
  async block(requestUser: RequestUser, id: string) {
    ensureAdminOrSelf(requestUser, id);

    const user = await prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      throw new HttpError(404, "User not found");
    }

    // Повторная блокировка не считается ошибкой: возвращаем уже заблокированного пользователя.
    if (!user.isActive) {
      return toPublicUser(user);
    }

    const blockedUser = await prisma.user.update({
      where: { id },
      data: { isActive: false },
    });

    return toPublicUser(blockedUser);
  },
};
