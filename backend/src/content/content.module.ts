import { Module } from "@nestjs/common";
import { UploadsModule } from "../uploads/uploads.module.js";
import {
  AdminAnnouncementsController,
  AdminGalleryController,
  AdminOpportunitiesController,
} from "./admin-content.controllers.js";
import { AnnouncementsService } from "./announcements.service.js";
import { GalleryService } from "./gallery.service.js";
import { OpportunitiesService } from "./opportunities.service.js";
import { PublicContentController } from "./public-content.controller.js";

@Module({
  imports: [UploadsModule],
  controllers: [
    PublicContentController,
    AdminOpportunitiesController,
    AdminAnnouncementsController,
    AdminGalleryController,
  ],
  providers: [OpportunitiesService, AnnouncementsService, GalleryService],
})
export class ContentModule {}
