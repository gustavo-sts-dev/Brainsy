import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "#config/env.config";
import type { FastifyReply, FastifyRequest } from "fastify";

async function validateRefreshToken(req: FastifyRequest, rep: FastifyReply) {
  const rawCookie = req.cookies["refresh_token"];

  if (!rawCookie) throw new Error("Cookie de sessão ausente.");

  const { valid, value } = req.unsignCookie(rawCookie);

  if (!valid || !value) throw new Error("Token inválido.");

  const refreshTokenPayload = jwt.verify(value, env.JWT_REFRESH_TOKEN_SECRET, {
    algorithms: ["HS256"],
  }) as JwtPayload;

  req.userId = refreshTokenPayload.sub!;

  return;
}

export { validateRefreshToken };
