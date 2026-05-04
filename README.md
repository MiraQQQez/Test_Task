# Users Service

REST API для работы с пользователями на Express, TypeScript, Prisma и SQLite.

## Запуск

```bash
npm install
npm run prisma:migrate -- --name init
npm run seed
npm run dev
```

Сервер будет доступен на `http://localhost:3000`.

HTML-панель для проверки API открывается в браузере:

```text
http://localhost:3000
```

Админ после seed:

```text
email: admin@example.com
password: Admin123!
```

## Endpoint

### POST `/api/auth/register`

Регистрирует обычного активного пользователя с ролью `user`.

```json
{
  "fullName": "Ivan Ivanov",
  "birthDate": "1995-05-15",
  "email": "ivan@example.com",
  "password": "password123"
}
```

### POST `/api/auth/login`

Авторизует пользователя и возвращает JWT.

```json
{
  "email": "admin@example.com",
  "password": "Admin123!"
}
```

### GET `/api/users/:id`

Возвращает пользователя по ID. Доступ есть у админа или у самого пользователя.

Заголовок:

```text
Authorization: Bearer <accessToken>
```

### GET `/api/users`

Возвращает список пользователей. Доступен только админу.

### PATCH `/api/users/:id/block`

Блокирует пользователя, выставляя `isActive=false`. Доступ есть у админа или у самого пользователя.

## Структура

```text
src/
  app.ts                         # Express-приложение, общие middleware и роуты
  server.ts                      # Запуск HTTP-сервера
  modules/
    auth/                        # Регистрация, логин, JWT
    users/                       # Получение и блокировка пользователей
  shared/
    config/                      # Переменные окружения
    errors/                      # HTTP-ошибки
    lib/                         # Общие клиенты, например Prisma
    middlewares/                 # Auth, validation, error handling
    types/                       # Расширения типов Express
prisma/
  schema.prisma                  # Схема БД
  seed.ts                        # Создание тестового админа
```
