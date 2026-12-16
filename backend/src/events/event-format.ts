import type { calendar_v3 } from "@googleapis/calendar";
import type { EventCategory } from "./events.dto.js";

// Converts between the dashboard's event fields and a Google Calendar event,
// using the same conventions the website's Events page reads
// (frontend/lib/events/ical.ts): a "[Workshop]" / "[Talk]" / "[Hangout]" title
// prefix for the category, and a "Register: <url>" line in the description.

export const LAGOS_TZ = "Africa/Lagos";

export type EventFields = {
  title: string;
  category: EventCategory;
  description: string;
  location: string | null;
  registerUrl: string | null;
  allDay: boolean;
  start: string;
  end: string;
};

const CATEGORY_LABEL: Record<EventCategory, string> = {
  workshop: "Workshop",
  talk: "Talk",
  hangout: "Hangout",
};

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

export function addDays(dateKey: string, days: number): string {
  const date = new Date(`${dateKey}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/** Returns an error message, or null when start/end are valid for the event type. */
export function checkTimes(allDay: boolean, start: string, end: string): string | null {
  if (allDay) {
    if (!DATE_ONLY.test(start) || !DATE_ONLY.test(end))
      return "All-day events need a start and end date.";
    if (Number.isNaN(Date.parse(start)) || Number.isNaN(Date.parse(end)))
      return "That date isn't valid.";
    return end < start ? "The end date can't be before the start date." : null;
  }
  const s = Date.parse(start);
  const e = Date.parse(end);
  if (DATE_ONLY.test(start) || DATE_ONLY.test(end) || Number.isNaN(s) || Number.isNaN(e)) {
    return "Timed events need a start and end date and time.";
  }
  return e <= s ? "The event has to end after it starts." : null;
}

export function toGoogleEvent(fields: EventFields): calendar_v3.Schema$Event {
  const description = [
    fields.description.trim(),
    fields.registerUrl ? `Register: ${fields.registerUrl}` : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  return {
    summary: `[${CATEGORY_LABEL[fields.category]}] ${fields.title.trim()}`,
    description,
    location: fields.location ?? "",
    // Google's all-day end date is exclusive; the dashboard's is inclusive.
    start: fields.allDay
      ? { date: fields.start, dateTime: null, timeZone: null }
      : { dateTime: new Date(fields.start).toISOString(), date: null, timeZone: LAGOS_TZ },
    end: fields.allDay
      ? { date: addDays(fields.end, 1), dateTime: null, timeZone: null }
      : { dateTime: new Date(fields.end).toISOString(), date: null, timeZone: LAGOS_TZ },
  };
}

/** Google Calendar's web editor saves descriptions as light HTML; turn that back into text. */
function htmlToText(value: string): string {
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li)>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");
}

export function fromGoogleEvent(event: calendar_v3.Schema$Event): EventFields {
  const rawTitle = event.summary ?? "";
  const prefix = rawTitle.match(/^\s*\[([A-Za-z]+)]\s*/);
  const label = prefix?.[1].toLowerCase();
  const category: EventCategory = label === "talk" || label === "hangout" ? label : "workshop";
  const title = prefix ? rawTitle.slice(prefix[0].length).trim() : rawTitle.trim();

  let registerUrl: string | null = null;
  const kept: string[] = [];
  for (const line of htmlToText(event.description ?? "").split("\n")) {
    const match: RegExpMatchArray | null =
      registerUrl === null ? line.match(/^\s*Register:\s*(\S+)\s*$/i) : null;
    if (match) registerUrl = match[1];
    else kept.push(line);
  }

  const allDay = Boolean(event.start?.date);
  return {
    title,
    category,
    description: kept.join("\n").trim(),
    location: event.location?.trim() || null,
    registerUrl,
    allDay,
    start: allDay ? event.start!.date! : new Date(event.start?.dateTime ?? 0).toISOString(),
    end: allDay
      ? addDays(event.end?.date ?? event.start!.date!, -1)
      : new Date(event.end?.dateTime ?? event.start?.dateTime ?? 0).toISOString(),
  };
}
