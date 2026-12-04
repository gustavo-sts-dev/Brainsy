import type { DB } from "#src/database/connect.database";
import { usersTable } from "#src/database/schemas/users.schema";
import { eq } from "drizzle-orm";
import type { UserData } from "#src/modules/users/users.types";

// Colunas seguras para expor: o hash da senha nunca sai daqui por acidente.
const publicColumns = {
  id: usersTable.id,
  email: usersTable.email,
  name: usersTable.name,
  username: usersTable.username,
  streak: usersTable.streak,
} as const;

class UsersRepository {
  private readonly db: DB;

  constructor(db: DB) {
    this.db = db;
  }

  findById(userId: string) {
    return this.db
      .select(publicColumns)
      .from(usersTable)
      .where(eq(usersTable.id, userId))
      .limit(1);
  }

  // Único método que traz a senha (hash): usado só no login.
  findByEmail(email: string) {
    return this.db
      .select({ ...publicColumns, password: usersTable.password })
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);
  }

  create(userData: Omit<UserData, "streak">) {
    return this.db
      .insert(usersTable)
      .values(userData)
      .returning(publicColumns);
  }

  update(userData: Partial<UserData>, userId: string) {
    return this.db
      .update(usersTable)
      .set(userData)
      .where(eq(usersTable.id, userId))
      .returning(publicColumns);
  }
}

export { UsersRepository };
