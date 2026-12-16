import { Injectable, NotFoundException } from "@nestjs/common";
import { desc, eq } from "drizzle-orm";
import { blankToNull, statusStamp } from "../common/dto.js";
import { InjectDb, type Database } from "../db/db.module.js";
import { announcements } from "../db/schema.js";
import type { CreateAnnouncementDto, UpdateAnnouncementDto } from "./announcements.dto.js";

@Injectable()
export class AnnouncementsService {
  constructor(@InjectDb() private readonly db: Database) {}

  listPublished() {
    return this.db
      .select()
      .from(announcements)
      .where(eq(announcements.status, "published"))
      .orderBy(desc(announcements.publishedAt))
      .limit(50);
  }

  listAll() {
    return this.db.select().from(announcements).orderBy(desc(announcements.updatedAt));
  }

  async create(dto: CreateAnnouncementDto, adminId: string) {
    const [row] = await this.db
      .insert(announcements)
      .values({
        ...dto,
        linkUrl: blankToNull(dto.linkUrl),
        linkLabel: blankToNull(dto.linkLabel),
        ...statusStamp(dto.status ?? "draft", "draft"),
        createdById: adminId,
        updatedById: adminId,
      })
      .returning();
    return row;
  }

  async update(id: string, dto: UpdateAnnouncementDto, adminId: string) {
    const current = await this.get(id);
    const [row] = await this.db
      .update(announcements)
      .set({
        ...dto,
        linkUrl: blankToNull(dto.linkUrl),
        linkLabel: blankToNull(dto.linkLabel),
        ...statusStamp(dto.status, current.status),
        updatedById: adminId,
        updatedAt: new Date(),
      })
      .where(eq(announcements.id, id))
      .returning();
    return row;
  }

  async remove(id: string) {
    await this.get(id);
    await this.db.delete(announcements).where(eq(announcements.id, id));
  }

  private async get(id: string) {
    const [row] = await this.db.select().from(announcements).where(eq(announcements.id, id));
    if (!row) throw new NotFoundException("That announcement no longer exists.");
    return row;
  }
}
