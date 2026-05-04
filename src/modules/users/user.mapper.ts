import type { User } from "../../../generated/prisma/client";

// Публичная версия пользователя не содержит passwordHash.
export type PublicUser = Omit<User, "passwordHash">;

// Mapper защищает API от случайной отдачи хэша пароля наружу.
export const toPublicUser = (user: User): PublicUser => {
  const { passwordHash: _passwordHash, ...publicUser } = user;
  return publicUser;
};
