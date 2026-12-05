import { DB } from "#src/database/connect.database";
import { JwtPayload } from "jsonwebtoken";

declare module "fastify" {
  interface FastifyInstance {
    db: DB;
  }
  interface FastifyRequest {
    userId: string;
    refreshToken: JwtPayload;
    refreshTokenValue: string;
  }
}
