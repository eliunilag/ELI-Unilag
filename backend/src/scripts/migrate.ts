import "../load-env.js";
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { fileURLToPath } from "node:url";
import { createPool } from "../db/db.module.js";

// Applies any new SQL migrations in backend/drizzle/ to the database.
// Runs automatically before the server starts (`npm start`).
const pool = createPool();
try {
  await migrate(drizzle(pool), {
    migrationsFolder: fileURLToPath(new URL("../../drizzle", import.meta.url)),
  });
  console.log("Database is up to date.");
} finally {
  await pool.end();
}
