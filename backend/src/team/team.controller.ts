import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { AdminGuard } from "../auth/auth.guard.js";
import {
  CreateTeamGroupDto,
  CreateTeamMemberDto,
  MoveDto,
  UpdateTeamGroupDto,
  UpdateTeamMemberDto,
} from "./team.dto.js";
import { TeamService, type GroupWithMembers } from "./team.service.js";

/** Public: the About page's leadership tags. */
@Controller("team")
export class PublicTeamController {
  constructor(private readonly team: TeamService) {}

  @Get()
  @Header("Cache-Control", "public, max-age=60")
  async list() {
    return (await this.team.list()).map((g: GroupWithMembers) => ({
      id: g.id,
      kind: g.kind,
      label: g.label,
      color: g.color,
      members: g.members.map((m) => ({
        id: m.id,
        name: m.name,
        role: m.role,
        imageUrl: m.imageUrl,
      })),
    }));
  }
}

/** Admin: edit tags and the people on them. Changes go live straight away. */
@Controller("admin/team")
@UseGuards(AdminGuard)
export class AdminTeamController {
  constructor(private readonly team: TeamService) {}

  @Get() list() {
    return this.team.list();
  }

  @Post("groups") createGroup(@Body() dto: CreateTeamGroupDto) {
    return this.team.createGroup(dto);
  }

  @Patch("groups/:id") updateGroup(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateTeamGroupDto,
  ) {
    return this.team.updateGroup(id, dto);
  }

  @Delete("groups/:id") @HttpCode(204) removeGroup(@Param("id", ParseUUIDPipe) id: string) {
    return this.team.removeGroup(id);
  }

  @Post("groups/:id/move") @HttpCode(204) moveGroup(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: MoveDto,
  ) {
    return this.team.moveGroup(id, dto.direction);
  }

  @Post("members") createMember(@Body() dto: CreateTeamMemberDto) {
    return this.team.createMember(dto);
  }

  @Patch("members/:id") updateMember(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: UpdateTeamMemberDto,
  ) {
    return this.team.updateMember(id, dto);
  }

  @Delete("members/:id") @HttpCode(204) removeMember(@Param("id", ParseUUIDPipe) id: string) {
    return this.team.removeMember(id);
  }

  @Post("members/:id/move") @HttpCode(204) moveMember(
    @Param("id", ParseUUIDPipe) id: string,
    @Body() dto: MoveDto,
  ) {
    return this.team.moveMember(id, dto.direction);
  }
}
