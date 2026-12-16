import { defineConfig } from "drizzle-kit";

try {
  process.loadEnvFile();
} catch {
  // No .env file: use the real environment.
}

// Used by `npm run db:generate` (writes SQL migrations to ./drizzle from
// src/db/schema.ts) and `npm run db:migrate` (applies them to DATABASE_URL).
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: process.env.DATABASE_URL ?? "",
  },
});
