import { integer, pgTable, uuid, varchar } from "drizzle-orm/pg-core";

const usersTable = pgTable("users", {
  id: uuid().primaryKey().defaultRandom(),
  username: varchar({ length: 255 }).notNull().unique(),
  name: varchar({ length: 255 }).notNull(),
  email: varchar({ length: 255 }).notNull().unique(),
  password: varchar({ length: 128 }).notNull(),
  streak: integer().default(1),
});

export { usersTable };
