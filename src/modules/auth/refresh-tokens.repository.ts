import type { DB } from "#src/database/connect.database";
import { refreshTokensTable } from "#src/database/schemas/refresh-tokens.schemas";
import { eq } from "drizzle-orm";

const publicColumns = {
  id: refreshTokensTable.id,
  hash_token: refreshTokensTable.hash_token,
} as const;

class RefreshTokensRepository {
  private readonly db: DB;

  constructor(db: DB) {
    this.db = db;
  }

  create(data: { hash_token: string; user_id: string; exp: Date }) {
    return this.db.insert(refreshTokensTable).values(data);
  }

  findByHash(hash: string) {
    return this.db
      .select(publicColumns)
      .from(refreshTokensTable)
      .where(eq(refreshTokensTable.hash_token, hash));
  }
}

export { RefreshTokensRepository };
