import { buildApp } from "#src/app";
import { env } from "#config/env.config";
import { connectDatabase } from "#database/connect.database";

async function startServer() {
  const app = await buildApp({
    logger: true,
    bodyLimit: 2097152, // 2MiB
    database: connectDatabase,
  });
  try {
    await app.listen({ port: env.PORT, host: "0.0.0.0" });
    app.log.info("Servidor iniciado com sucesso!");
  } catch (error) {
    app.log.error(error);
    process.exit(1);
  }
}

startServer();
