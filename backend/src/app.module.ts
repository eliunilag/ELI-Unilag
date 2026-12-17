import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { AuthModule } from "./auth/auth.module.js";
import { ContentModule } from "./content/content.module.js";
import { DbModule } from "./db/db.module.js";
import { EventsModule } from "./events/events.module.js";
import { HealthController } from "./health.controller.js";
import { PagePhotosModule } from "./page-photos/page-photos.js";
import { TeamModule } from "./team/team.module.js";
import { UploadsModule } from "./uploads/uploads.module.js";

@Module({
  imports: [
    // Global rate limit per client IP; login has its own stricter limit.
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    DbModule,
    AuthModule,
    UploadsModule,
    ContentModule,
    EventsModule,
    TeamModule,
    PagePhotosModule,
  ],
  controllers: [HealthController],
  providers: [{ provide: APP_GUARD, useClass: ThrottlerGuard }],
})
export class AppModule {}
