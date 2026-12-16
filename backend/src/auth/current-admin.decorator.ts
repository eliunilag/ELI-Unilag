import { createParamDecorator, type ExecutionContext } from "@nestjs/common";
import type { AuthedRequest, SessionAdmin } from "./auth.types.js";

/** The logged-in admin, available on routes behind AdminGuard. */
export const CurrentAdmin = createParamDecorator(
  (_data: unknown, context: ExecutionContext): SessionAdmin =>
    context.switchToHttp().getRequest<AuthedRequest>().admin,
);
