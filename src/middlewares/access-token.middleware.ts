import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "#config/env.config";
import type { FastifyReply, FastifyRequest } from "fastify";

async function validateAccessToken(req: FastifyRequest, rep: FastifyReply) {
  const rawCookie = req.cookies["access_token"];

  console.log(rawCookie)

  if (!rawCookie) throw new Error("Cookie de sessão ausente.");

  const { valid, value } = req.unsignCookie(rawCookie);

  if (!valid || !value) throw new Error("Token inválido.");

  const accessTokenPayload = jwt.verify(value, env.JWT_ACCESS_TOKEN_SECRET, {
    algorithms: ["HS256"],
  }) as JwtPayload;

  req.userId = accessTokenPayload.sub!;

  return;
}

export { validateAccessToken };
