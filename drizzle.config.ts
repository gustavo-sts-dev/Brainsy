import { defineConfig } from "drizzle-kit";
import { env, loadEnvFile } from "node:process";

if(env.NODE_ENV !== "production") loadEnvFile("./.env.local")

export default defineConfig({
  out: "./drizzle",
  schema: "./src/database/schemas/index.schemas.ts",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
});
