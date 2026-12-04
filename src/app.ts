import fastify, { type FastifyPluginCallback } from "fastify";
import helmet from "@fastify/helmet";
import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import {
  type ZodTypeProvider,
  validatorCompiler,
  serializerCompiler,
  jsonSchemaTransform,
} from "@fastify/type-provider-zod";
import z from "zod";
import { env } from "#config/env.config";
import { appRoutes } from "#src/modules/routes";

type BuildOpts = {
  logger?: boolean;
  bodyLimit: number;
  database: FastifyPluginCallback;
};

async function buildApp({
  database,
  ...opts
}: BuildOpts) {
  const app = fastify(opts).withTypeProvider<ZodTypeProvider>();

  app.setValidatorCompiler(validatorCompiler);
  app.setSerializerCompiler(serializerCompiler);

  const origins = env.ORIGINS;

  app.register(helmet, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
      },
    },
    referrerPolicy: {
      policy: "same-origin",
    },
    hsts: {
      maxAge: 31536000,
    },
    frameguard: {
      action: "sameorigin",
    },
  });
  app.register(cookie, {
    secret: env.COOKIE_SECRET,
  });
  app.register(cors, {
    origin(origin, callback) {
      if (!origin || origins.includes(origin)) callback(null, true);
      else callback(new Error("Origem não aceita."), false);
    },
    credentials: true,
  });

  async function registerSwagger() {
    await app.register(swagger, {
      openapi: {
        info: {
          title: "Brainsy API",
          description: "Documentação automática gerada pelo Fastify",
          version: "1.0.0",
        },
      },
      transform: jsonSchemaTransform,
    });

    await app.register(swaggerUi, {
      routePrefix: "/docs",
    });
  }

  if (env.NODE_ENV === "development") await registerSwagger();

  await app.register(database);

  app.register(appRoutes, {
    prefix: "/api/v1",
  });

  app.get(
    "/health",
    {
      schema: {
        response: {
          200: z.object({
            status: z.string(),
          }),
        },
      },
    },
    async () => ({ status: "ok" }),
  );

  app.setErrorHandler((error, req, rep) => {
    const status = error.statusCode ?? 500;

    if (status < 500) return rep.send(error); // 4xx: comportamento padrão

    const cause = error.cause as
      { message?: string; code?: string } | undefined;
    req.log.error(
      { err: error, causeMessage: cause?.message, causeCode: cause?.code },
      "unhandled error",
    );

    return rep.status(500).send({
      statusCode: 500,
      error: "Internal Server Error",
      message: "Erro interno do servidor.",
    });
  });

  return app;
}

export { buildApp };
