import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import type { calendar_v3 } from "@googleapis/calendar";
import { desc, eq } from "drizzle-orm";
import { blankToNull } from "../common/dto.js";
import { InjectDb, type Database } from "../db/db.module.js";
import { eventDrafts, type EventDraft } from "../db/schema.js";
import { checkTimes, type EventFields, fromGoogleEvent, toGoogleEvent } from "./event-format.js";
import type { CreateEventDto, UpdateEventDto } from "./events.dto.js";
import { GoogleCalendarService } from "./google-calendar.service.js";

// Published events live only in Google Calendar, so an edit made there or in
// the dashboard is the same edit. Drafts live in the database until published.
// Ids are prefixed so one route can handle both: "draft_<uuid>" / "cal_<googleId>".

export type AdminEvent = EventFields & {
  id: string;
  status: "draft" | "published";
  /** Repeating events are shown but must be edited in Google Calendar itself. */
  repeating: boolean;
  calendarLink: string | null;
  updatedAt: string | null;
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const GOOGLE_ID = /^[a-z0-9_]{5,1024}$/i;

type ParsedId = { kind: "draft"; id: string } | { kind: "cal"; id: string };

function parseId(id: string): ParsedId {
  if (id.startsWith("draft_") && UUID.test(id.slice(6))) return { kind: "draft", id: id.slice(6) };
  if (id.startsWith("cal_") && GOOGLE_ID.test(id.slice(4))) return { kind: "cal", id: id.slice(4) };
  throw new NotFoundException("That event no longer exists.");
}

function fromDraft(d: EventDraft): AdminEvent {
  return {
    id: `draft_${d.id}`,
    status: "draft",
    repeating: false,
    calendarLink: null,
    updatedAt: d.updatedAt.toISOString(),
    title: d.title,
    category: d.category as EventFields["category"],
    description: d.description,
    location: d.location,
    registerUrl: d.registerUrl,
    allDay: d.allDay,
    start: d.start,
    end: d.end,
  };
}

function fromCalendar(e: calendar_v3.Schema$Event): AdminEvent {
  return {
    ...fromGoogleEvent(e),
    id: `cal_${e.id}`,
    status: "published",
    repeating: Boolean(e.recurrence?.length),
    calendarLink: e.htmlLink ?? null,
    updatedAt: e.updated ?? null,
  };
}

function normalise(fields: EventFields): EventFields {
  const error = checkTimes(fields.allDay, fields.start, fields.end);
  if (error) throw new BadRequestException(error);
  return {
    ...fields,
    // Timed events are stored as UTC instants so drafts and calendar events compare cleanly.
    start: fields.allDay ? fields.start : new Date(fields.start).toISOString(),
    end: fields.allDay ? fields.end : new Date(fields.end).toISOString(),
    title: fields.title.trim(),
    description: (fields.description ?? "").trim(),
    location: blankToNull(fields.location) ?? null,
    registerUrl: blankToNull(fields.registerUrl) ?? null,
  };
}

@Injectable()
export class EventsService {
  constructor(
    @InjectDb() private readonly db: Database,
    private readonly calendar: GoogleCalendarService,
  ) {}

  async list(): Promise<{ calendarConnected: boolean; items: AdminEvent[] }> {
    const drafts = await this.db.select().from(eventDrafts).orderBy(desc(eventDrafts.updatedAt));
    const published = this.calendar.isConnected
      ? (await this.calendar.list()).map(fromCalendar)
      : [];
    const items = [...drafts.map(fromDraft), ...published].sort((a, b) =>
      a.start.localeCompare(b.start),
    );
    return { calendarConnected: this.calendar.isConnected, items };
  }

  async create(dto: CreateEventDto, adminId: string): Promise<AdminEvent> {
    const { status = "draft", ...rest } = dto;
    const fields = normalise({ description: "", location: null, registerUrl: null, ...rest });
    if (status === "published")
      return fromCalendar(await this.calendar.insert(toGoogleEvent(fields)));
    const [row] = await this.db
      .insert(eventDrafts)
      .values({ ...fields, createdById: adminId, updatedById: adminId })
      .returning();
    return fromDraft(row);
  }

  async update(rawId: string, dto: UpdateEventDto, adminId: string): Promise<AdminEvent> {
    const { status, ...changes } = dto;
    const id = parseId(rawId);

    if (id.kind === "draft") {
      const draft = await this.getDraft(id.id);
      const fields = normalise({ ...fromDraft(draft), ...changes } as EventFields);
      if (status === "published") {
        // Publish: create it in Google Calendar first, then drop the draft.
        const created = await this.calendar.insert(toGoogleEvent(fields));
        await this.db.delete(eventDrafts).where(eq(eventDrafts.id, draft.id));
        return fromCalendar(created);
      }
      const [row] = await this.db
        .update(eventDrafts)
        .set({ ...fields, updatedById: adminId, updatedAt: new Date() })
        .where(eq(eventDrafts.id, draft.id))
        .returning();
      return fromDraft(row);
    }

    const current = await this.getEditableCalendarEvent(id.id);
    const fields = normalise({ ...fromGoogleEvent(current), ...changes } as EventFields);
    if (status === "draft") {
      // Unpublish: keep it as a draft here, then take it off the calendar.
      const [row] = await this.db
        .insert(eventDrafts)
        .values({ ...fields, createdById: adminId, updatedById: adminId })
        .returning();
      await this.calendar.remove(id.id);
      return fromDraft(row);
    }
    return fromCalendar(await this.calendar.patch(id.id, toGoogleEvent(fields)));
  }

  async remove(rawId: string): Promise<void> {
    const id = parseId(rawId);
    if (id.kind === "draft") {
      await this.getDraft(id.id);
      await this.db.delete(eventDrafts).where(eq(eventDrafts.id, id.id));
      return;
    }
    await this.getEditableCalendarEvent(id.id);
    await this.calendar.remove(id.id);
  }

  private async getDraft(id: string): Promise<EventDraft> {
    const [draft] = await this.db.select().from(eventDrafts).where(eq(eventDrafts.id, id));
    if (!draft) throw new NotFoundException("That event no longer exists.");
    return draft;
  }

  private async getEditableCalendarEvent(id: string): Promise<calendar_v3.Schema$Event> {
    let event: calendar_v3.Schema$Event;
    try {
      event = await this.calendar.get(id);
    } catch (error) {
      if ((error as { code?: number }).code === 404 || (error as { code?: number }).code === 410) {
        throw new NotFoundException("That event was already removed from Google Calendar.");
      }
      throw error;
    }
    if (event.status === "cancelled")
      throw new NotFoundException("That event was already removed from Google Calendar.");
    if (event.recurrence?.length || event.recurringEventId) {
      throw new ConflictException("This is a repeating event. Edit it in Google Calendar instead.");
    }
    return event;
  }
}
