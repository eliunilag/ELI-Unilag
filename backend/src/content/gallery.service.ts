import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { desc, eq } from "drizzle-orm";
import { blankToNull, statusStamp } from "../common/dto.js";
import { InjectDb, type Database } from "../db/db.module.js";
import { galleryPhotos } from "../db/schema.js";
import { CloudinaryService } from "../uploads/cloudinary.service.js";
import type { CreateGalleryPhotoDto, UpdateGalleryPhotoDto } from "./gallery.dto.js";

@Injectable()
export class GalleryService {
  constructor(
    @InjectDb() private readonly db: Database,
    private readonly cloudinary: CloudinaryService,
  ) {}

  listPublished() {
    return this.db
      .select()
      .from(galleryPhotos)
      .where(eq(galleryPhotos.status, "published"))
      .orderBy(desc(galleryPhotos.publishedAt));
  }

  listAll() {
    return this.db.select().from(galleryPhotos).orderBy(desc(galleryPhotos.updatedAt));
  }

  async create(dto: CreateGalleryPhotoDto, adminId: string) {
    this.assertOwnImage(dto.imageUrl);
    const [row] = await this.db
      .insert(galleryPhotos)
      .values({
        ...dto,
        caption: blankToNull(dto.caption),
        date: blankToNull(dto.date),
        imagePublicId: blankToNull(dto.imagePublicId),
        ...statusStamp(dto.status ?? "draft", "draft"),
        createdById: adminId,
        updatedById: adminId,
      })
      .returning();
    return row;
  }

  async update(id: string, dto: UpdateGalleryPhotoDto, adminId: string) {
    const current = await this.get(id);
    if (dto.imageUrl !== undefined) this.assertOwnImage(dto.imageUrl);
    const [row] = await this.db
      .update(galleryPhotos)
      .set({
        ...dto,
        caption: blankToNull(dto.caption),
        date: blankToNull(dto.date),
        imagePublicId: blankToNull(dto.imagePublicId),
        ...statusStamp(dto.status, current.status),
        updatedById: adminId,
        updatedAt: new Date(),
      })
      .where(eq(galleryPhotos.id, id))
      .returning();
    // A replaced image is no longer used anywhere: remove it from Cloudinary too.
    if (
      dto.imagePublicId !== undefined &&
      current.imagePublicId &&
      current.imagePublicId !== row.imagePublicId
    ) {
      await this.cloudinary.deleteImage(current.imagePublicId);
    }
    return row;
  }

  async remove(id: string) {
    const current = await this.get(id);
    await this.db.delete(galleryPhotos).where(eq(galleryPhotos.id, id));
    if (current.imagePublicId) await this.cloudinary.deleteImage(current.imagePublicId);
  }

  private assertOwnImage(url: string) {
    if (!this.cloudinary.isOwnImageUrl(url)) {
      throw new BadRequestException(
        "Upload the photo through the dashboard instead of pasting a link.",
      );
    }
  }

  private async get(id: string) {
    const [row] = await this.db.select().from(galleryPhotos).where(eq(galleryPhotos.id, id));
    if (!row) throw new NotFoundException("That photo no longer exists.");
    return row;
  }
}
