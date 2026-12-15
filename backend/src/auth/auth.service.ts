import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { InjectDb, type Database } from "../db/db.module.js";
import { admins } from "../db/schema.js";
import { BCRYPT_ROUNDS, type SessionAdmin } from "./auth.types.js";

// Compared against when the email doesn't exist, so a wrong email takes as long
// as a wrong password and response timing doesn't reveal which admins exist.
const DUMMY_HASH = bcrypt.hashSync("not-a-real-password", BCRYPT_ROUNDS);

const INVALID_LOGIN = "That email and password don't match an admin account.";

@Injectable()
export class AuthService {
  constructor(
    @InjectDb() private readonly db: Database,
    private readonly jwt: JwtService,
  ) {}

  async login(email: string, password: string): Promise<{ token: string; admin: SessionAdmin }> {
    const [admin] = await this.db
      .select()
      .from(admins)
      .where(eq(admins.email, email.trim().toLowerCase()));

    const ok = await bcrypt.compare(password, admin?.passwordHash ?? DUMMY_HASH);
    if (!admin || !ok) throw new UnauthorizedException(INVALID_LOGIN);

    await this.db.update(admins).set({ lastLoginAt: new Date() }).where(eq(admins.id, admin.id));
    const session: SessionAdmin = { id: admin.id, email: admin.email, name: admin.name };
    const token = await this.jwt.signAsync({ sub: admin.id });
    return { token, admin: session };
  }

  /** Resolves a session token to a current admin, or null if invalid/expired/deleted. */
  async verify(token: string): Promise<SessionAdmin | null> {
    let sub: string;
    try {
      ({ sub } = await this.jwt.verifyAsync<{ sub: string }>(token));
    } catch {
      return null;
    }
    // Looked up every request, so removing an admin from the table ends their session at once.
    const [admin] = await this.db
      .select({ id: admins.id, email: admins.email, name: admins.name })
      .from(admins)
      .where(eq(admins.id, sub));
    return admin ?? null;
  }

  async changePassword(adminId: string, currentPassword: string, newPassword: string) {
    const [admin] = await this.db.select().from(admins).where(eq(admins.id, adminId));
    if (!admin || !(await bcrypt.compare(currentPassword, admin.passwordHash))) {
      throw new UnauthorizedException("Your current password is incorrect.");
    }
    const passwordHash = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);
    await this.db.update(admins).set({ passwordHash }).where(eq(admins.id, adminId));
  }
}
