import { createContainer } from "./composition/container.ts";
import { env } from "./infrastructure/config/env.ts";
import { logger } from "./infrastructure/logging/logger.ts";

const { app, db } = createContainer(env.DATABASE_URL);
const server = app.listen(env.PORT, () => {
  logger.info({ port: env.PORT }, "Recruitment service listening");
});

function shutdown() {
  server.close(() => db.$client.end());
}

process.once("SIGINT", shutdown);
process.once("SIGTERM", shutdown);
