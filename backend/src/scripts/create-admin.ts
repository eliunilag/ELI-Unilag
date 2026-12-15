import "../load-env.js";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/node-postgres";
import { randomBytes } from "node:crypto";
import { parseArgs } from "node:util";
import { createPool } from "../db/db.module.js";
import { admins } from "../db/schema.js";
import { BCRYPT_ROUNDS } from "../auth/auth.types.js";

// There's no sign-up page: admins are added (or have their password reset)
// with this script, run by someone with access to the database settings.
//
//   npm run admin:create -- --email someone@example.com --name "Their Name"
//   npm run admin:create -- --email someone@example.com --reset
//
// It prints a one-time random password to pass on privately; they can change
// it from the dashboard after logging in.

const { values } = parseArgs({
  options: {
    email: { type: "string" },
    name: { type: "string" },
    reset: { type: "boolean", default: false },
  },
});

const email = values.email?.trim().toLowerCase();
if (!email || !email.includes("@")) {
  console.error(
    'Usage: npm run admin:create -- --email someone@example.com --name "Their Name" [--reset]',
  );
  process.exit(1);
}

const password = randomBytes(12).toString("base64url");
const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
const pool = createPool();
const db = drizzle(pool);

try {
  const [existing] = await db.select().from(admins).where(eq(admins.email, email));
  if (existing && !values.reset) {
    console.error(`${email} is already an admin. Add --reset to give them a new password.`);
    process.exitCode = 1;
  } else if (!existing && values.reset) {
    console.error(`${email} isn't an admin yet. Leave out --reset to add them.`);
    process.exitCode = 1;
  } else if (existing) {
    await db.update(admins).set({ passwordHash }).where(eq(admins.id, existing.id));
    console.log(`New password for ${email}: ${password}`);
  } else {
    if (!values.name?.trim()) {
      console.error('Add their name, e.g. --name "Ada Lovelace".');
      process.exitCode = 1;
    } else {
      await db.insert(admins).values({ email, name: values.name.trim(), passwordHash });
      console.log(`Added ${email}. One-time password: ${password}`);
    }
  }
  if (!process.exitCode) console.log("Share it privately; they can change it after logging in.");
} finally {
  await pool.end();
}
