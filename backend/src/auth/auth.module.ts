import { Global, Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { requireEnv } from "../config.js";
import { AuthController } from "./auth.controller.js";
import { AdminGuard } from "./auth.guard.js";
import { AuthService } from "./auth.service.js";
import { SESSION_HOURS } from "./auth.types.js";

@Global()
@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: () => ({
        secret: requireEnv("JWT_SECRET"),
        signOptions: { expiresIn: `${SESSION_HOURS}h` },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, AdminGuard],
  exports: [AuthService, AdminGuard],
})
export class AuthModule {}
