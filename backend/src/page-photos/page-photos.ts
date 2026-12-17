import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Put,
  UseGuards,
} from "@nestjs/common";
import { IsOptional, IsString, IsUrl, MaxLength, MinLength } from "class-validator";
import { eq } from "drizzle-orm";
import { AdminGuard } from "../auth/auth.guard.js";
import type { SessionAdmin } from "../auth/auth.types.js";
import { CurrentAdmin } from "../auth/current-admin.decorator.js";
import { URL_OPTIONS } from "../common/dto.js";
import { InjectDb, type Database } from "../db/db.module.js";
import { pagePhotos } from "../db/schema.js";
import { CloudinaryService } from "../uploads/cloudinary.service.js";
import { UploadsModule } from "../uploads/uploads.module.js";

// Fixed photo spots on the site. Add a spot here, then render it on the page
// with the same slot id (see frontend/lib/pagePhotos.ts).
export const PAGE_PHOTO_SLOTS = [
  { slot: "about-hero", label: "ELi team in merch", page: "About · Top of the page" },
  { slot: "about-eld", label: "Engineering Ladies Day", page: "About · Key moments" },
  { slot: "about-outreach", label: "Secondary school pad outreach", page: "About · Key moments" },
  { slot: "about-training", label: "Training & tech conference", page: "About · Key moments" },
] as const;

const SLOT_IDS: readonly string[] = PAGE_PHOTO_SLOTS.map((s) => s.slot);

export class SetPagePhotoDto {
  @IsUrl(URL_OPTIONS)
  @MaxLength(1000)
  imageUrl!: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  imagePublicId?: string | null;

  @IsString()
  @MinLength(3)
  @MaxLength(300)
  alt!: string;
}

@Injectable()
export class PagePhotosService {
  constructor(
    @InjectDb() private readonly db: Database,
    private readonly cloudinary: CloudinaryService,
  ) {}

  async list() {
    const rows = await this.db.select().from(pagePhotos);
    return PAGE_PHOTO_SLOTS.map((s) => {
      const row = rows.find((r) => r.slot === s.slot);
      return {
        ...s,
        photo: row ? { imageUrl: row.imageUrl, alt: row.alt, updatedAt: row.updatedAt } : null,
      };
    });
  }

  async set(slot: string, dto: SetPagePhotoDto, adminId: string) {
    this.assertSlot(slot);
    if (!this.cloudinary.isOwnImageUrl(dto.imageUrl)) {
      throw new BadRequestException(
        "Upload the photo through the dashboard instead of pasting a link.",
      );
    }
    const [previous] = await this.db.select().from(pagePhotos).where(eq(pagePhotos.slot, slot));
    // Same photo, new description: keep the stored id so it isn't deleted below.
    const samePhoto = previous?.imageUrl === dto.imageUrl;
    const values = {
      imageUrl: dto.imageUrl,
      imagePublicId: samePhoto ? previous.imagePublicId : (dto.imagePublicId ?? null),
      alt: dto.alt.trim(),
      updatedById: adminId,
      updatedAt: new Date(),
    };
    await this.db
      .insert(pagePhotos)
      .values({ slot, ...values })
      .onConflictDoUpdate({ target: pagePhotos.slot, set: values });
    if (previous?.imagePublicId && previous.imagePublicId !== values.imagePublicId) {
      await this.cloudinary.deleteImage(previous.imagePublicId);
    }
  }

  async clear(slot: string) {
    this.assertSlot(slot);
    const [previous] = await this.db.select().from(pagePhotos).where(eq(pagePhotos.slot, slot));
    await this.db.delete(pagePhotos).where(eq(pagePhotos.slot, slot));
    if (previous?.imagePublicId) await this.cloudinary.deleteImage(previous.imagePublicId);
  }

  private assertSlot(slot: string) {
    if (!SLOT_IDS.includes(slot)) throw new NotFoundException("That photo spot doesn't exist.");
  }
}

/** Public: { [slot]: { imageUrl, alt } } for spots that have a photo. */
@Controller("page-photos")
export class PublicPagePhotosController {
  constructor(private readonly photos: PagePhotosService) {}

  @Get()
  @Header("Cache-Control", "public, max-age=60")
  async list() {
    const entries = (await this.photos.list())
      .filter((s) => s.photo)
      .map((s) => [s.slot, { imageUrl: s.photo!.imageUrl, alt: s.photo!.alt }]);
    return Object.fromEntries(entries);
  }
}

@Controller("admin/page-photos")
@UseGuards(AdminGuard)
export class AdminPagePhotosController {
  constructor(private readonly photos: PagePhotosService) {}

  @Get() list() {
    return this.photos.list();
  }

  @Put(":slot") @HttpCode(204) set(
    @Param("slot") slot: string,
    @Body() dto: SetPagePhotoDto,
    @CurrentAdmin() admin: SessionAdmin,
  ) {
    return this.photos.set(slot, dto, admin.id);
  }

  @Delete(":slot") @HttpCode(204) clear(@Param("slot") slot: string) {
    return this.photos.clear(slot);
  }
}

@Module({
  imports: [UploadsModule],
  controllers: [PublicPagePhotosController, AdminPagePhotosController],
  providers: [PagePhotosService],
})
export class PagePhotosModule {}
