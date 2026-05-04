import { app } from "./app";
import { env } from "./shared/config/env";

// Точка входа приложения. app описывает API, а server.ts запускает HTTP-сервер на нужном порту.
app.listen(env.PORT, () => {
  console.log(`Server is running on http://localhost:${env.PORT}`);
});
