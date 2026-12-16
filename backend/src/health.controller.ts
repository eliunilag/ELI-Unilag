import { Controller, Get } from "@nestjs/common";

/** Render pings this to check the service is up. */
@Controller("health")
export class HealthController {
  @Get() check() {
    return { ok: true };
  }
}
