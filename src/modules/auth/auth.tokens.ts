import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "#src/config/env.config";
import { randomUUID } from "node:crypto";

type TokenType = "access" | "refresh";

const TOKEN_CONFIG: Record<
  TokenType,
  { secret: string; options: SignOptions }
> = {
  access: {
    secret: env.JWT_ACCESS_TOKEN_SECRET,
    options: {
      algorithm: "HS256",
      expiresIn: env.ACCESS_TOKEN_EXPIRATION as SignOptions["expiresIn"],
    },
  },
  refresh: {
    secret: env.JWT_REFRESH_TOKEN_SECRET,
    options: {
      algorithm: "HS256",
      expiresIn: env.REFRESH_TOKEN_EXPIRATION as SignOptions["expiresIn"],
    },
  },
};

function generateToken(type: TokenType, userId: string) {
  const { secret, options } = TOKEN_CONFIG[type];
  return jwt.sign({}, secret, {
    ...options,
    subject: userId,
    jwtid: randomUUID(),
  });
}

export function generateAuthTokens(userId: string) {
  return {
    accessToken: generateToken("access", userId),
    refreshToken: generateToken("refresh", userId),
  };
}

export type AuthTokens = ReturnType<typeof generateAuthTokens>;
