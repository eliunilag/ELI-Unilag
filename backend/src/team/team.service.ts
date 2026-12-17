import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { and, asc, eq, max, sql } from "drizzle-orm";
import { blankToNull } from "../common/dto.js";
import { InjectDb, type Database } from "../db/db.module.js";
import { teamGroups, teamMembers, type TeamGroup, type TeamMember } from "../db/schema.js";
import { CloudinaryService } from "../uploads/cloudinary.service.js";
import type {
  CreateTeamGroupDto,
  CreateTeamMemberDto,
  UpdateTeamGroupDto,
  UpdateTeamMemberDto,
} from "./team.dto.js";

export type GroupWithMembers = TeamGroup & { members: TeamMember[] };

@Injectable()
export class TeamService {
  constructor(
    @InjectDb() private readonly db: Database,
    private readonly cloudinary: CloudinaryService,
  ) {}

  /** Executives first, then teams, each in the admins' chosen order. */
  async list(): Promise<GroupWithMembers[]> {
    const groups = await this.db
      .select()
      .from(teamGroups)
      .orderBy(sql`${teamGroups.kind} = 'team'`, asc(teamGroups.sortOrder), asc(teamGroups.label));
    const members = await this.db
      .select()
      .from(teamMembers)
      .orderBy(asc(teamMembers.sortOrder), asc(teamMembers.name));
    return groups.map((g) => ({ ...g, members: members.filter((m) => m.groupId === g.id) }));
  }

  // ---------- Tags (groups) ----------

  async createGroup(dto: CreateTeamGroupDto) {
    const [{ last }] = await this.db
      .select({ last: max(teamGroups.sortOrder) })
      .from(teamGroups)
      .where(eq(teamGroups.kind, dto.kind));
    const [row] = await this.db
      .insert(teamGroups)
      .values({ ...dto, label: dto.label.trim(), sortOrder: (last ?? 0) + 1 })
      .returning();
    return row;
  }

  async updateGroup(id: string, dto: UpdateTeamGroupDto) {
    await this.getGroup(id);
    const [row] = await this.db
      .update(teamGroups)
      .set({ ...dto, label: dto.label?.trim(), updatedAt: new Date() })
      .where(eq(teamGroups.id, id))
      .returning();
    return row;
  }

  async removeGroup(id: string) {
    await this.getGroup(id);
    const members = await this.db.select().from(teamMembers).where(eq(teamMembers.groupId, id));
    await this.db.delete(teamGroups).where(eq(teamGroups.id, id));
    for (const m of members)
      if (m.imagePublicId) await this.cloudinary.deleteImage(m.imagePublicId);
  }

  async moveGroup(id: string, direction: "up" | "down") {
    const group = await this.getGroup(id);
    const siblings = await this.db
      .select()
      .from(teamGroups)
      .where(eq(teamGroups.kind, group.kind))
      .orderBy(asc(teamGroups.sortOrder), asc(teamGroups.label));
    await this.reorder(siblings, id, direction, (rowId, sortOrder) =>
      this.db.update(teamGroups).set({ sortOrder }).where(eq(teamGroups.id, rowId)),
    );
  }

  // ---------- People (members) ----------

  async createMember(dto: CreateTeamMemberDto) {
    await this.getGroup(dto.groupId);
    this.assertOwnImage(dto.imageUrl);
    const [{ last }] = await this.db
      .select({ last: max(teamMembers.sortOrder) })
      .from(teamMembers)
      .where(eq(teamMembers.groupId, dto.groupId));
    const [row] = await this.db
      .insert(teamMembers)
      .values({
        groupId: dto.groupId,
        name: dto.name.trim(),
        role: blankToNull(dto.role) ?? null,
        imageUrl: blankToNull(dto.imageUrl) ?? null,
        imagePublicId: blankToNull(dto.imagePublicId) ?? null,
        sortOrder: (last ?? 0) + 1,
      })
      .returning();
    return row;
  }

  async updateMember(id: string, dto: UpdateTeamMemberDto) {
    const current = await this.getMember(id);
    if (dto.groupId) await this.getGroup(dto.groupId);
    this.assertOwnImage(dto.imageUrl);
    const [row] = await this.db
      .update(teamMembers)
      .set({
        groupId: dto.groupId,
        name: dto.name?.trim(),
        role: blankToNull(dto.role),
        imageUrl: blankToNull(dto.imageUrl),
        imagePublicId: blankToNull(dto.imagePublicId),
        updatedAt: new Date(),
      })
      .where(eq(teamMembers.id, id))
      .returning();
    // A replaced or removed photo isn't used anywhere else: clean it up.
    if (current.imagePublicId && current.imagePublicId !== row.imagePublicId) {
      await this.cloudinary.deleteImage(current.imagePublicId);
    }
    return row;
  }

  async removeMember(id: string) {
    const current = await this.getMember(id);
    await this.db.delete(teamMembers).where(eq(teamMembers.id, id));
    if (current.imagePublicId) await this.cloudinary.deleteImage(current.imagePublicId);
  }

  async moveMember(id: string, direction: "up" | "down") {
    const member = await this.getMember(id);
    const siblings = await this.db
      .select()
      .from(teamMembers)
      .where(and(eq(teamMembers.groupId, member.groupId)))
      .orderBy(asc(teamMembers.sortOrder), asc(teamMembers.name));
    await this.reorder(siblings, id, direction, (rowId, sortOrder) =>
      this.db.update(teamMembers).set({ sortOrder }).where(eq(teamMembers.id, rowId)),
    );
  }

  // ---------- Helpers ----------

  /** Swaps a row with its neighbour, renumbering the list 1..n so gaps never build up. */
  private async reorder<T extends { id: string }>(
    rows: T[],
    id: string,
    direction: "up" | "down",
    save: (id: string, sortOrder: number) => PromiseLike<unknown>,
  ) {
    const from = rows.findIndex((r) => r.id === id);
    const to = direction === "up" ? from - 1 : from + 1;
    if (to < 0 || to >= rows.length) return;
    const next = [...rows];
    [next[from], next[to]] = [next[to], next[from]];
    for (const [i, row] of next.entries()) await save(row.id, i + 1);
  }

  private assertOwnImage(url: string | null | undefined) {
    if (url && !this.cloudinary.isOwnImageUrl(url)) {
      throw new BadRequestException(
        "Upload the photo through the dashboard instead of pasting a link.",
      );
    }
  }

  private async getGroup(id: string) {
    const [row] = await this.db.select().from(teamGroups).where(eq(teamGroups.id, id));
    if (!row) throw new NotFoundException("That team tag no longer exists.");
    return row;
  }

  private async getMember(id: string) {
    const [row] = await this.db.select().from(teamMembers).where(eq(teamMembers.id, id));
    if (!row) throw new NotFoundException("That person is no longer on the team list.");
    return row;
  }
}
