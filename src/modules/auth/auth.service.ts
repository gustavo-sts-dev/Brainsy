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
import { DatabaseError } from "@neondatabase/serverless";

const PG_UNIQUE_VIOLATION = "23505";

const codeOf = (error: unknown) => {
  if (
    error instanceof DrizzleQueryError &&
    error.cause instanceof DatabaseError
  )
    return error.cause.code;
};

function isUniqueViolation(error: unknown) {
  return codeOf(error) === PG_UNIQUE_VIOLATION;
}

type PublicUser = { id: string; name: string; username: string; email: string, streak: number | null };

function buildAuthResult(user: PublicUser) {
  return {
    tokens: generateAuthTokens(user.id),
    user: { name: user.name, username: user.username, email: user.email, streak: user.streak },
  };
}

class AuthService {
  private readonly usersRepository: UsersRepository;

  constructor(usersRepository: UsersRepository) {
    this.usersRepository = usersRepository;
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

  async renewCookies(userId: string) {
    return generateAuthTokens(userId);
  }
}

export { AuthService };
