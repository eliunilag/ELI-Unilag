import { PartialType } from "@nestjs/mapped-types";
import {
  IsDateString,
  IsIn,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
  ValidateIf,
} from "class-validator";
import { StatusField, URL_OPTIONS } from "../common/dto.js";

export const OPPORTUNITY_TYPES = [
  "internship",
  "scholarship",
  "job",
  "competition",
  "programme",
  "other",
] as const;

export class CreateOpportunityDto extends StatusField {
  @IsString()
  @MinLength(2)
  @MaxLength(140)
  title!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(140)
  organization!: string;

  @IsIn(OPPORTUNITY_TYPES)
  type!: (typeof OPPORTUNITY_TYPES)[number];

  @IsString()
  @MinLength(10)
  @MaxLength(4000)
  description!: string;

  @IsUrl(URL_OPTIONS, { message: "Apply link must be a full web address starting with https://" })
  @MaxLength(1000)
  applyUrl!: string;

  @IsOptional()
  @IsString()
  @MaxLength(140)
  location?: string | null;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null && v !== "")
  @IsDateString({ strict: true })
  deadline?: string | null;
}

export class UpdateOpportunityDto extends PartialType(CreateOpportunityDto) {}
