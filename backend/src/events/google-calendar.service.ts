import { Injectable, ServiceUnavailableException } from "@nestjs/common";
import calendarPkg, { type calendar_v3 } from "@googleapis/calendar";
import { JWT } from "google-auth-library";
import { googleCalendarConfig } from "../config.js";

const LIST_PAST_DAYS = 90;

/** Thin wrapper over the Google Calendar API, signed in as the ELi service account. */
@Injectable()
export class GoogleCalendarService {
  private readonly config = googleCalendarConfig();
  private readonly api: calendar_v3.Calendar | null;

  constructor() {
    this.api = this.config
      ? calendarPkg.calendar({
          version: "v3",
          auth: new JWT({
            email: this.config.clientEmail,
            key: this.config.privateKey,
            scopes: ["https://www.googleapis.com/auth/calendar.events"],
          }),
        })
      : null;
  }

  get isConnected(): boolean {
    return this.api !== null;
  }

  private client(): { api: calendar_v3.Calendar; calendarId: string } {
    if (!this.api || !this.config) {
      throw new ServiceUnavailableException(
        "Google Calendar isn't connected yet, so events can only be saved as drafts.",
      );
    }
    return { api: this.api, calendarId: this.config.calendarId };
  }

  /** Events from 90 days ago onwards. Repeating events come back once, as their series. */
  async list(): Promise<calendar_v3.Schema$Event[]> {
    const { api, calendarId } = this.client();
    const timeMin = new Date(Date.now() - LIST_PAST_DAYS * 86_400_000).toISOString();
    const items: calendar_v3.Schema$Event[] = [];
    let pageToken: string | undefined;
    do {
      const res = await api.events.list({ calendarId, timeMin, maxResults: 250, pageToken });
      items.push(...(res.data.items ?? []).filter((e) => e.status !== "cancelled"));
      pageToken = res.data.nextPageToken ?? undefined;
    } while (pageToken);
    return items;
  }

  async get(eventId: string): Promise<calendar_v3.Schema$Event> {
    const { api, calendarId } = this.client();
    return (await api.events.get({ calendarId, eventId })).data;
  }

  async insert(event: calendar_v3.Schema$Event): Promise<calendar_v3.Schema$Event> {
    const { api, calendarId } = this.client();
    return (await api.events.insert({ calendarId, requestBody: event })).data;
  }

  async patch(eventId: string, event: calendar_v3.Schema$Event): Promise<calendar_v3.Schema$Event> {
    const { api, calendarId } = this.client();
    return (await api.events.patch({ calendarId, eventId, requestBody: event })).data;
  }

  async remove(eventId: string): Promise<void> {
    const { api, calendarId } = this.client();
    await api.events.delete({ calendarId, eventId });
  }
}
