import { Body, Controller, Get, HttpCode, Post, Res, UseGuards } from "@nestjs/common";
import { Throttle } from "@nestjs/throttler";
import type { CookieOptions, Response } from "express";
import { isProduction } from "../config.js";
import { ChangePasswordDto, LoginDto } from "./auth.dto.js";
import { AdminGuard } from "./auth.guard.js";
import { AuthService } from "./auth.service.js";
import { SESSION_COOKIE, SESSION_HOURS, type SessionAdmin } from "./auth.types.js";
import { CurrentAdmin } from "./current-admin.decorator.js";
import { LoginThrottlerGuard } from "./login-throttler.guard.js";

// httpOnly: page scripts can't read it. SameSite=Lax: other sites can't send it
// with their own POSTs. The website proxies /api/* to this server, so the
// cookie belongs to the website's own domain.
const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: isProduction,
  path: "/",
};

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("login")
  @HttpCode(200)
  @UseGuards(LoginThrottlerGuard)
  @Throttle({ default: { limit: 8, ttl: 15 * 60_000 } })
  async login(@Body() dto: LoginDto, @Res({ passthrough: true }) res: Response) {
    const { token, admin } = await this.auth.login(dto.email, dto.password);
    res.cookie(SESSION_COOKIE, token, { ...cookieOptions, maxAge: SESSION_HOURS * 3_600_000 });
    return { admin };
  }

  @Post("logout")
  @HttpCode(204)
  logout(@Res({ passthrough: true }) res: Response): void {
    res.clearCookie(SESSION_COOKIE, cookieOptions);
  }

  @Get("me")
  @UseGuards(AdminGuard)
  me(@CurrentAdmin() admin: SessionAdmin) {
    return { admin };
  }

  @Post("change-password")
  @HttpCode(204)
  @UseGuards(AdminGuard)
  async changePassword(@CurrentAdmin() admin: SessionAdmin, @Body() dto: ChangePasswordDto) {
    await this.auth.changePassword(admin.id, dto.currentPassword, dto.newPassword);
  }
}
