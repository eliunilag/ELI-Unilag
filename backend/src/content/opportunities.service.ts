import { Injectable, NotFoundException } from "@nestjs/common";
import { and, asc, desc, eq, gte, isNull, or, sql } from "drizzle-orm";
import { blankToNull, statusStamp } from "../common/dto.js";
import { InjectDb, type Database } from "../db/db.module.js";
import { opportunities } from "../db/schema.js";
import type { CreateOpportunityDto, UpdateOpportunityDto } from "./opportunities.dto.js";

@Injectable()
export class OpportunitiesService {
  constructor(@InjectDb() private readonly db: Database) {}

  /** Public list: published, and not past their deadline (in Lagos time). Soonest deadline first. */
  listPublished() {
    const todayInLagos = sql`(now() at time zone 'Africa/Lagos')::date`;
    return this.db
      .select()
      .from(opportunities)
      .where(
        and(
          eq(opportunities.status, "published"),
          or(isNull(opportunities.deadline), gte(opportunities.deadline, todayInLagos)),
        ),
      )
      .orderBy(sql`${opportunities.deadline} asc nulls last`, desc(opportunities.publishedAt));
  }

  listAll() {
    return this.db
      .select()
      .from(opportunities)
      .orderBy(desc(opportunities.updatedAt), asc(opportunities.title));
  }

  async create(dto: CreateOpportunityDto, adminId: string) {
    const [row] = await this.db
      .insert(opportunities)
      .values({
        ...dto,
        location: blankToNull(dto.location),
        deadline: blankToNull(dto.deadline),
        ...statusStamp(dto.status ?? "draft", "draft"),
        createdById: adminId,
        updatedById: adminId,
      })
      .returning();
    return row;
  }

  async update(id: string, dto: UpdateOpportunityDto, adminId: string) {
    const current = await this.get(id);
    const [row] = await this.db
      .update(opportunities)
      .set({
        ...dto,
        location: blankToNull(dto.location),
        deadline: blankToNull(dto.deadline),
        ...statusStamp(dto.status, current.status),
        updatedById: adminId,
        updatedAt: new Date(),
      })
      .where(eq(opportunities.id, id))
      .returning();
    return row;
  }

  async remove(id: string) {
    await this.get(id);
    await this.db.delete(opportunities).where(eq(opportunities.id, id));
  }

  private async get(id: string) {
    const [row] = await this.db.select().from(opportunities).where(eq(opportunities.id, id));
    if (!row) throw new NotFoundException("That opportunity no longer exists.");
    return row;
  }
}
