import { Controller, Get, Header } from "@nestjs/common";
import type { Announcement, GalleryPhoto, Opportunity } from "../db/schema.js";
import { AnnouncementsService } from "./announcements.service.js";
import { GalleryService } from "./gallery.service.js";
import { OpportunitiesService } from "./opportunities.service.js";

// Public, read-only, published content for the website. Internal fields
// (status, who edited it) are left out of these responses.

@Controller()
export class PublicContentController {
  constructor(
    private readonly opportunities: OpportunitiesService,
    private readonly announcements: AnnouncementsService,
    private readonly gallery: GalleryService,
  ) {}

  @Get("opportunities")
  @Header("Cache-Control", "public, max-age=60")
  async listOpportunities() {
    return (await this.opportunities.listPublished()).map(publicOpportunity);
  }

  @Get("announcements")
  @Header("Cache-Control", "public, max-age=60")
  async listAnnouncements() {
    return (await this.announcements.listPublished()).map(publicAnnouncement);
  }

  @Get("gallery")
  @Header("Cache-Control", "public, max-age=60")
  async listGallery() {
    return (await this.gallery.listPublished()).map(publicPhoto);
  }
}

const publicOpportunity = (o: Opportunity) => ({
  id: o.id,
  title: o.title,
  organization: o.organization,
  type: o.type,
  description: o.description,
  applyUrl: o.applyUrl,
  location: o.location,
  deadline: o.deadline,
  publishedAt: o.publishedAt,
});

const publicAnnouncement = (a: Announcement) => ({
  id: a.id,
  title: a.title,
  body: a.body,
  linkUrl: a.linkUrl,
  linkLabel: a.linkLabel,
  publishedAt: a.publishedAt,
});

const publicPhoto = (p: GalleryPhoto) => ({
  id: p.id,
  title: p.title,
  alt: p.alt,
  caption: p.caption,
  date: p.date,
  category: p.category,
  size: p.size,
  featured: p.featured,
  imageUrl: p.imageUrl,
});
