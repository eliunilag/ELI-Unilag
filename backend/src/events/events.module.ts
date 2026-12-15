import { Module } from "@nestjs/common";
import { AdminEventsController } from "./events.controller.js";
import { EventsService } from "./events.service.js";
import { GoogleCalendarService } from "./google-calendar.service.js";

@Module({
  controllers: [AdminEventsController],
  providers: [EventsService, GoogleCalendarService],
})
export class EventsModule {}
