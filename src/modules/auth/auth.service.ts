import { AppError } from "#src/errors/app.error";
import type { UsersRepository } from "#src/modules/users/users.repository";
import { generateAuthTokens } from "#src/modules/auth/auth.tokens";
import {
  getDummyHash,
  hashPassword,
  verifyPassword,
} from "#src/modules/auth/auth.password";
import type { LoginBody, RegisterBody } from "#src/modules/auth/auth.schemas";
import { DrizzleQueryError } from "drizzle-orm";
import { RefreshTokensRepository } from "#src/modules/auth/refresh-tokens.repository";
import { createHash } from "node:crypto";

const sha256 = (value: string) =>
  createHash("sha256").update(value).digest("hex");

const PG_UNIQUE_VIOLATION = "23505";

function isUniqueViolation(error: unknown): boolean {
  let current: unknown = error;

  for (let depth = 0; depth < 5 && current; depth++) {
    if (
      typeof current === "object" &&
      (current as { code?: unknown }).code === PG_UNIQUE_VIOLATION
    ) {
      return true;
    }
    current = (current as { cause?: unknown }).cause;
  }

  return false;
}

type PublicUser = {
  id: string;
  name: string;
  username: string;
  email: string;
  streak: number | null;
};

function buildAuthResult(user: PublicUser) {
  return {
    tokens: generateAuthTokens(user.id),
    user: {
      name: user.name,
      username: user.username,
      email: user.email,
      streak: user.streak,
    },
  };
}

class AuthService {
  private readonly usersRepository: UsersRepository;
  private readonly refreshTokensRepository: RefreshTokensRepository;

  constructor(
    usersRepository: UsersRepository,
    refreshTokensRepository: RefreshTokensRepository,
  ) {
    this.usersRepository = usersRepository;
    this.refreshTokensRepository = refreshTokensRepository;
  }

  async register({ name, username, email, password }: RegisterBody) {
    const passwordHash = await hashPassword(password);

    try {
      const [user] = await this.usersRepository.create({
        name,
        username,
        email,
        password: passwordHash,
      });
      return buildAuthResult(user);
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new AppError("Usuário ou e-mail já cadastrado.", 409);
      }
      throw error;
    }
  }

  async login({ email, password }: LoginBody) {
    let user;

    try {
      [user] = await this.usersRepository.findByEmail(email);
    } catch (error) {
      if (error instanceof DrizzleQueryError) {
        throw new AppError("Erro ao consultar o banco.", 500);
      }
      throw error;
    }

    const isValid = await verifyPassword(
      user?.password ?? (await getDummyHash()),
      password,
    );

    if (!user || !isValid) throw new AppError("Credenciais inválidas.", 401);

    return buildAuthResult(user);
  }

  async renewCookies(userId: string, refreshToken: string, exp: number) {
    try {
      await this.refreshTokensRepository.create({
        hash_token: sha256(refreshToken),
        user_id: userId,
        exp: new Date(exp * 1000),
      });
    } catch (error) {
      if (isUniqueViolation(error)) {
        throw new AppError("Refresh token já utilizado.", 401);
      }
      throw error;
    }

    return generateAuthTokens(userId);
  }
}

export { AuthService };
