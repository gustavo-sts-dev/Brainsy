import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { env } from "#src/config/env.config";
import fp from "fastify-plugin";

const client = neon(env.DATABASE_URL);
const db = drizzle({ client });

type DB = typeof db;

const connectDatabase = fp(async (fastify) => {
  fastify.decorate("db", db);
});

export { connectDatabase, type DB };
