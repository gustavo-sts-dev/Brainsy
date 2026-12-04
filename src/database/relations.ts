import { defineRelations } from "drizzle-orm";
import * as schema from "#database/schemas/index.schemas";

export const relations = defineRelations(schema, (r) => ({
  usersTable: {},
}));
