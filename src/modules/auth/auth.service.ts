import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";

import { Prisma } from "../../../generated/prisma/client";
import { env } from "../../shared/config/env";
import { HttpError } from "../../shared/errors/http-error";
import { prisma } from "../../shared/lib/prisma";
import { toPublicUser } from "../users/user.mapper";
import type { LoginInput, RegisterInput } from "./auth.schemas";

// Количество раундов bcrypt: чем больше значение, тем дороже подбор пароля, но тем медленнее хэширование.
const PASSWORD_SALT_ROUNDS = 10;

// Создает JWT. В subject кладется id пользователя, а в payload - роль для быстрой проверки прав.
const createToken = (user: { id: string; role: "admin" | "user" }) => {
  const options: SignOptions = {
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  };

  return jwt.sign({ role: user.role }, env.JWT_SECRET, {
    ...options,
    subject: user.id,
  });
};

export const authService = {
  // Регистрация создает активного пользователя с ролью user по умолчанию.
  async register(input: RegisterInput) {
    // Пароль никогда не сохраняется в открытом виде: в БД попадет только bcrypt-хэш.
    const passwordHash = await bcrypt.hash(input.password, PASSWORD_SALT_ROUNDS);

    try {
      const user = await prisma.user.create({
        data: {
          fullName: input.fullName,
          birthDate: input.birthDate,
          email: input.email,
          passwordHash,
        },
      });

      return toPublicUser(user);
    } catch (error) {
      // Prisma P2002 означает нарушение уникального ограничения, здесь это duplicate email.
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new HttpError(409, "User with this email already exists");
      }

      throw error;
    }
  },

  // Логин проверяет email, пароль, активность пользователя и возвращает JWT.
  async login(input: LoginInput) {
    const user = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (!user || !(await bcrypt.compare(input.password, user.passwordHash))) {
      throw new HttpError(401, "Invalid email or password");
    }

    if (!user.isActive) {
      throw new HttpError(403, "User is blocked");
    }

    // Наружу возвращаем токен и пользователя без passwordHash.
    return {
      accessToken: createToken({ id: user.id, role: user.role }),
      user: toPublicUser(user),
    };
  },
};
