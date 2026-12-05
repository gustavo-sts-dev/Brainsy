import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "@fastify/type-provider-zod";
import { UsersRepository } from "#src/modules/users/users.repository";
import { AuthController } from "#src/modules/auth/auth.controller";
import {
  authResponseSchema,
  loginBodySchema,
  registerBodySchema,
} from "#src/modules/auth/auth.schemas";
import { AuthService } from "#src/modules/auth/auth.service";
import { validateRefreshToken } from "#src/middlewares/refresh-token.middleware";
import { RefreshTokensRepository } from "#src/modules/auth/refresh-tokens.repository";

export function authRoutes(app: FastifyInstance) {
  const controller = new AuthController(
    new AuthService(
      new UsersRepository(app.db),
      new RefreshTokensRepository(app.db),
    ),
  );
  const router = app.withTypeProvider<ZodTypeProvider>();

  router.post(
    "/register",
    {
      schema: {
        body: registerBodySchema,
        response: { 201: authResponseSchema },
      },
    },
    controller.register.bind(controller),
  );

  router.post(
    "/login",
    {
      schema: {
        body: loginBodySchema,
        response: { 200: authResponseSchema },
      },
    },
    controller.login.bind(controller),
  );

  router.post(
    "/renew-cookies",
    {
      preHandler: validateRefreshToken,
    },
    controller.renewCookies.bind(controller),
  );
}
