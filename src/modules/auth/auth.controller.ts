import jwt, { type JwtPayload } from "jsonwebtoken";
import type { FastifyReply, FastifyRequest } from "fastify";
import type { AuthService } from "#src/modules/auth/auth.service";
import type { AuthTokens } from "#src/modules/auth/auth.tokens";
import type { LoginBody, RegisterBody } from "#src/modules/auth/auth.schemas";

const COOKIE_BASE = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  signed: true,
} as const;

function secondsUntilExpiry(token: string) {
  const exp = (jwt.decode(token) as JwtPayload | null)?.exp;
  return exp ? Math.max(exp - Math.floor(Date.now() / 1000), 0) : undefined;
}

function setAuthCookies(rep: FastifyReply, tokens: AuthTokens) {
  rep.setCookie("access_token", tokens.accessToken, {
    ...COOKIE_BASE,
    maxAge: secondsUntilExpiry(tokens.accessToken),
  });
  rep.setCookie("refresh_token", tokens.refreshToken, {
    ...COOKIE_BASE,
    maxAge: secondsUntilExpiry(tokens.refreshToken),
  });
}

class AuthController {
  private readonly authService: AuthService;

  constructor(authService: AuthService) {
    this.authService = authService;
  }

  async register(
    req: FastifyRequest<{ Body: RegisterBody }>,
    rep: FastifyReply,
  ) {
    const { tokens, user } = await this.authService.register(req.body);
    setAuthCookies(rep, tokens);
    return rep.status(201).send({ status: "ok", data: { user } });
  }

  async login(req: FastifyRequest<{ Body: LoginBody }>, rep: FastifyReply) {
    const { tokens, user } = await this.authService.login(req.body);
    setAuthCookies(rep, tokens);
    return rep.status(200).send({ status: "ok", data: { user } });
  }

  async renewCookies(req: FastifyRequest, rep: FastifyReply) {
    const tokens = await this.authService.renewCookies(
      req.userId,
      req.refreshTokenValue,
      req.refreshToken.exp!,
    );
    setAuthCookies(rep, tokens);
    return rep.status(200).send({});
  }
}

export { AuthController };
