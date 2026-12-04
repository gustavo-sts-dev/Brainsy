import { DB } from "#src/database/connect.database";

declare module "fastify" {
  interface FastifyInstance {
    db: DB;
  }
  interface FastifyRequest {
    userId: string;
  }
}
