import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { AdminGuard } from "../auth/auth.guard.js";
import type { SessionAdmin } from "../auth/auth.types.js";
import { CurrentAdmin } from "../auth/current-admin.decorator.js";
import { CreateEventDto, UpdateEventDto } from "./events.dto.js";
import { EventsService } from "./events.service.js";

@Controller("admin/events")
@UseGuards(AdminGuard)
export class AdminEventsController {
  constructor(private readonly events: EventsService) {}

  @Get() list() {
    return this.events.list();
  }

  @Post() create(@Body() dto: CreateEventDto, @CurrentAdmin() admin: SessionAdmin) {
    return this.events.create(dto, admin.id);
  }

  @Patch(":id") update(
    @Param("id") id: string,
    @Body() dto: UpdateEventDto,
    @CurrentAdmin() admin: SessionAdmin,
  ) {
    return this.events.update(id, dto, admin.id);
  }

  @Delete(":id") @HttpCode(204) remove(@Param("id") id: string) {
    return this.events.remove(id);
  }
}
