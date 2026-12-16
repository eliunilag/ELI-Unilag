import type { Request } from "express";

export type SessionAdmin = { id: string; email: string; name: string };

export type AuthedRequest = Request & { admin: SessionAdmin };

export const SESSION_COOKIE = "eli_admin_session";
export const SESSION_HOURS = 12;

/** bcrypt cost for admin passwords (about a quarter-second per check). */
export const BCRYPT_ROUNDS = 12;
