import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";

import { PrismaClient } from "../../../generated/prisma/client";
import { env } from "../config/env";

// Adapter нужен Prisma 7 для подключения к SQLite через better-sqlite3.
const adapter = new PrismaBetterSqlite3({
  url: env.DATABASE_URL,
});

// Единый Prisma Client переиспользуется во всех сервисах для запросов к базе данных.
export const prisma = new PrismaClient({ adapter });
