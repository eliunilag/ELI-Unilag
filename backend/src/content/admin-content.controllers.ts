import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { AdminGuard } from "../auth/auth.guard.js";
import type { SessionAdmin } from "../auth/auth.types.js";
import { CurrentAdmin } from "../auth/current-admin.decorator.js";
import { CreateAnnouncementDto, UpdateAnnouncementDto } from "./announcements.dto.js";
import { AnnouncementsService } from "./announcements.service.js";
import { CreateGalleryPhotoDto, UpdateGalleryPhotoDto } from "./gallery.dto.js";
import { GalleryService } from "./gallery.service.js";
import { CreateOpportunityDto, UpdateOpportunityDto } from "./opportunities.dto.js";
import { OpportunitiesService } from "./opportunities.service.js";

// Admin-only editing. Every route requires a logged-in admin (AdminGuard).
// Publishing is just an update with { status: "published" }; the author can
// publish their own draft.

@Controller("admin/opportunities")
@UseGuards(AdminGuard)
export class AdminOpportunitiesController {
  constructor(private readonly service: OpportunitiesService) {}

  @Get() list() {
    return this.service.listAll();
  }

  @Post() create(@Body() dto: CreateOpportunityDto, @CurrentAdmin() admin: SessionAdmin) {
    return this.service.create(dto, admin.id);
  }

  @Patch(":id") update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateOpportunityDto,
    @CurrentAdmin() admin: SessionAdmin,
  ) {
    return this.service.update(id, dto, admin.id);
  }

  @Delete(":id") @HttpCode(204) remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }
}

@Controller("admin/announcements")
@UseGuards(AdminGuard)
export class AdminAnnouncementsController {
  constructor(private readonly service: AnnouncementsService) {}

  @Get() list() {
    return this.service.listAll();
  }

  @Post() create(@Body() dto: CreateAnnouncementDto, @CurrentAdmin() admin: SessionAdmin) {
    return this.service.create(dto, admin.id);
  }

  @Patch(":id") update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateAnnouncementDto,
    @CurrentAdmin() admin: SessionAdmin,
  ) {
    return this.service.update(id, dto, admin.id);
  }

  @Delete(":id") @HttpCode(204) remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }
}

@Controller("admin/gallery")
@UseGuards(AdminGuard)
export class AdminGalleryController {
  constructor(private readonly service: GalleryService) {}

  @Get() list() {
    return this.service.listAll();
  }

  @Post() create(@Body() dto: CreateGalleryPhotoDto, @CurrentAdmin() admin: SessionAdmin) {
    return this.service.create(dto, admin.id);
  }

  @Patch(":id") update(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateGalleryPhotoDto,
    @CurrentAdmin() admin: SessionAdmin,
  ) {
    return this.service.update(id, dto, admin.id);
  }

  @Delete(":id") @HttpCode(204) remove(@Param("id", ParseUUIDPipe) id: string) {
    return this.service.remove(id);
  }
}
