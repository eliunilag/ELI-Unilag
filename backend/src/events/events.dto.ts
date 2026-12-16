import { PartialType } from "@nestjs/mapped-types";
import {
  IsBoolean,
  IsIn,
  IsOptional,
  IsString,
  IsUrl,
  MaxLength,
  MinLength,
  ValidateIf,
} from "class-validator";
import { StatusField, URL_OPTIONS } from "../common/dto.js";

// Must match EventCategory in frontend/types/events.ts.
export const EVENT_CATEGORIES = ["workshop", "talk", "hangout"] as const;
export type EventCategory = (typeof EVENT_CATEGORIES)[number];

export class CreateEventDto extends StatusField {
  @IsString()
  @MinLength(2)
  @MaxLength(140)
  title!: string;

  @IsIn(EVENT_CATEGORIES)
  category!: EventCategory;

  @IsOptional()
  @IsString()
  @MaxLength(4000)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  location?: string | null;

  @IsOptional()
  @ValidateIf((_o, v) => v !== null && v !== "")
  @IsUrl(URL_OPTIONS, {
    message: "Registration link must be a full web address starting with https://",
  })
  @MaxLength(1000)
  registerUrl?: string | null;

  @IsBoolean()
  allDay!: boolean;

  /** All-day: YYYY-MM-DD. Timed: an ISO date-time with offset, e.g. 2027-01-20T16:00:00+01:00. */
  @IsString()
  @MaxLength(40)
  start!: string;

  /** Same format as start. For all-day events the end date is the last day (inclusive). */
  @IsString()
  @MaxLength(40)
  end!: string;
}

export class UpdateEventDto extends PartialType(CreateEventDto) {}
