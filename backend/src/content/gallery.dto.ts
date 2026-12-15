import { PartialType } from "@nestjs/mapped-types";
import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
} from "class-validator";
import { StatusField, URL_OPTIONS } from "../common/dto.js";

// Must match GALLERY_CATEGORIES in frontend/lib/gallery.ts.
export const GALLERY_CATEGORIES = [
  "eld",
  "outreach",
  "training",
  "conference",
  "movie-night",
  "dinner",
] as const;
export const GALLERY_SIZES = ["normal", "tall", "wide"] as const;

export class CreateGalleryPhotoDto extends StatusField {
  @IsString()
  @MinLength(2)
  @MaxLength(140)
  title!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(300)
  alt!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  caption?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  date?: string | null;

  @IsIn(GALLERY_CATEGORIES)
  category!: (typeof GALLERY_CATEGORIES)[number];

  @IsOptional()
  @IsIn(GALLERY_SIZES)
  size?: (typeof GALLERY_SIZES)[number];

  @IsOptional()
  @IsBoolean()
  featured?: boolean;

  // Must be an image this API uploaded to Cloudinary (checked in the service).
  @IsUrl(URL_OPTIONS)
  @MaxLength(1000)
  imageUrl!: string;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  imagePublicId?: string | null;
}

export class UpdateGalleryPhotoDto extends PartialType(CreateGalleryPhotoDto) {}
