import type { FastifyInstance } from "fastify";
import type { ZodTypeProvider } from "@fastify/type-provider-zod";
import { validateAccessToken } from "#src/middlewares/access-token.middleware";
import { UsersController } from "#src/modules/users/users.controller";
import { UsersService } from "#src/modules/users/users.service";
import { UsersRepository } from "#src/modules/users/users.repository";
import type { UserData } from "#src/modules/users/users.types";
import {
  getMeResponse,
  updateMeBody,
  updateMeResponse,
} from "#src/modules/users/users.schemas";

export function usersRoutes(app: FastifyInstance) {
  const controller = new UsersController(
    new UsersService(new UsersRepository(app.db)),
  );

  app.withTypeProvider<ZodTypeProvider>().get(
    "/me",
    {
      preHandler: [validateAccessToken],
      schema: { response: { 200: getMeResponse } },
    },
    controller.getMe.bind(controller),
  );

  app
    .withTypeProvider<ZodTypeProvider>()
    .put<{ Body: Partial<Omit<UserData, "password">> }>(
      "/me",
      {
        preHandler: [validateAccessToken],
        schema: { body: updateMeBody, response: { 200: updateMeResponse } },
      },
      controller.updateMe.bind(controller),
    );
}
