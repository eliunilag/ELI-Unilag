import { Injectable } from "@nestjs/common";
import { ThrottlerGuard } from "@nestjs/throttler";
import type { Request } from "express";

/**
 * Limits login attempts per email address (on top of the global per-IP limit),
 * since requests reach the API through the website's proxy and IPs alone are a
 * weak signal. A locked email unlocks by itself after the window passes.
 */
@Injectable()
export class LoginThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Request): Promise<string> {
    const email: unknown = req.body?.email;
    return `login:${typeof email === "string" ? email.trim().toLowerCase() : req.ip}`;
  }
}
