import jwt, { type JwtPayload } from "jsonwebtoken";
import { env } from "#config/env.config";
import { AppError } from "#src/errors/app.error";
import type { FastifyRequest } from "fastify";

async function validateRefreshToken(req: FastifyRequest) {
  const rawCookie = req.cookies["refresh_token"];
  if (!rawCookie) throw new AppError("Cookie de sessão ausente.", 401);

  const { valid, value } = req.unsignCookie(rawCookie);
  if (!valid || !value) throw new AppError("Token inválido.", 401);

  let payload: JwtPayload;
  try {
    payload = jwt.verify(value, env.JWT_REFRESH_TOKEN_SECRET, {
      algorithms: ["HS256"],
    }) as JwtPayload;
  } catch {
    throw new AppError("Token inválido ou expirado.", 401);
  }

  if (!payload.sub || !payload.exp) {
    throw new AppError("Token inválido.", 401);
  }

  req.userId = payload.sub;
  req.refreshToken = payload;
  req.refreshTokenValue = value; // string original, para o hash
}

export { validateRefreshToken };
