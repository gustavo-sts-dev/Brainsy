import type { FastifyInstance } from "fastify";
import { authRoutes } from "#src/modules/auth/auth.routes";
import { usersRoutes } from "#src/modules/users/users.routes";

export function appRoutes(app: FastifyInstance) {
  app.register(authRoutes, { prefix: "/auth" });
  app.register(usersRoutes, { prefix: "/users" });
}
