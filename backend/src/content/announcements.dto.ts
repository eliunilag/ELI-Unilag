import { PartialType } from "@nestjs/mapped-types";
import { IsOptional, IsString, IsUrl, MaxLength, MinLength, ValidateIf } from "class-validator";
import { StatusField, URL_OPTIONS } from "../common/dto.js";

export class CreateAnnouncementDto extends StatusField {
  @IsString()
  @MinLength(2)
  @MaxLength(140)
  title!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(4000)
  body!: string;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null && v !== "")
  @IsUrl(URL_OPTIONS, { message: "Link must be a full web address starting with https://" })
  @MaxLength(1000)
  linkUrl?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  linkLabel?: string | null;
}

export class UpdateAnnouncementDto extends PartialType(CreateAnnouncementDto) {}
