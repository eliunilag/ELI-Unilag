import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { type AuthedRequest, SESSION_COOKIE } from "./auth.types.js";

/** Protects every /admin/* route: requires a valid admin session cookie. */
@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<AuthedRequest>();
    const token: unknown = req.cookies?.[SESSION_COOKIE];
    const admin = typeof token === "string" ? await this.auth.verify(token) : null;
    if (!admin) throw new UnauthorizedException("Please log in again.");
    req.admin = admin;
    return true;
  }
}
