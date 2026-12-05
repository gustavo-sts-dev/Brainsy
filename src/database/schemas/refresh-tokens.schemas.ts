import { pgTable, date, uuid, varchar } from "drizzle-orm/pg-core";

const refreshTokensTable = pgTable("refresh_tokens", {
  id: uuid().primaryKey().defaultRandom(),
  hash_token: varchar({ length: 255 }).notNull().unique(),
  exp: date({ mode: "date" }).notNull(),
  user_id: uuid().notNull(),
});

export { refreshTokensTable };
