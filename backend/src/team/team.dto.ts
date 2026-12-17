import { PartialType } from "@nestjs/mapped-types";
import { IsIn, IsOptional, IsString, IsUrl, IsUUID, MaxLength, MinLength } from "class-validator";
import { URL_OPTIONS } from "../common/dto.js";

// tokens.css colour names a tag can use; must match frontend/lib/admin/team.ts.
export const TAG_COLORS = ["pink", "purple", "teal", "yellow", "orange", "peri"] as const;
export const GROUP_KINDS = ["executive", "team"] as const;

export class CreateTeamGroupDto {
  @IsIn(GROUP_KINDS)
  kind!: (typeof GROUP_KINDS)[number];

  @IsString()
  @MinLength(2)
  @MaxLength(80)
  label!: string;

  @IsIn(TAG_COLORS)
  color!: (typeof TAG_COLORS)[number];
}

export class UpdateTeamGroupDto extends PartialType(CreateTeamGroupDto) {}

export class CreateTeamMemberDto {
  @IsUUID()
  groupId!: string;

  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  role?: string | null;

  @IsOptional()
  @IsUrl(URL_OPTIONS)
  @MaxLength(1000)
  imageUrl?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  imagePublicId?: string | null;
}

export class UpdateTeamMemberDto extends PartialType(CreateTeamMemberDto) {}

export class MoveDto {
  @IsIn(["up", "down"])
  direction!: "up" | "down";
}
