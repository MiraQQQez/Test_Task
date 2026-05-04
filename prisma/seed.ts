import bcrypt from "bcryptjs";
import "dotenv/config";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

import { PrismaClient } from "../generated/prisma/client";

// Seed использует тот же SQLite adapter, что и основное приложение.
const adapter = new PrismaBetterSqlite3({
  url: process.env.DATABASE_URL ?? "file:./dev.db",
});

const prisma = new PrismaClient({ adapter });

async function main() {
  // Пароль тестового администратора также сохраняется только в виде хэша.
  const passwordHash = await bcrypt.hash("Admin123!", 10);

  // upsert делает seed идемпотентным: повторный запуск не создаст второго админа.
  await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      fullName: "Default Admin",
      birthDate: new Date("1990-01-01"),
      email: "admin@example.com",
      passwordHash,
      role: "admin",
    },
  });
}

main()
  .then(async () => {
    // Корректно закрываем подключение к базе после успешного выполнения seed.
    await prisma.$disconnect();
    console.log("Seed completed. Admin: admin@example.com / Admin123!");
  })
  .catch(async (error) => {
    console.error(error);
    // Закрываем подключение и при ошибке, чтобы процесс не завис.
    await prisma.$disconnect();
    process.exit(1);
  });
