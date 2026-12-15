import type { Metadata } from "next";
import Section from "@/components/Section";
import EventsHero from "@/components/EventsHero";
import EventsCalendarSection from "@/components/EventsCalendarSection";
import EventsGalleryTeaser from "@/components/EventsGalleryTeaser";
import { getEvents } from "@/lib/events/ical";
import {
  getLagosToday,
  getUpcomingEvents,
  daysBetweenKeys,
  lagosDateKeyFromInstant,
} from "@/lib/events/calendar";
import "@/styles/events.css";

// Re-reads the calendar feed at most every 5 minutes — see
// frontend/lib/events/ical.ts and frontend/docs/events-calendar.md.
export const revalidate = 300;

export const metadata: Metadata = { title: "Events — ELi" };

export default async function EventsPage() {
  const { events, usedFallback } = await getEvents();
  const todayKey = getLagosToday();
  const soonest = getUpcomingEvents(events, todayKey, 1)[0];
  const daysUntilNext = soonest
    ? daysBetweenKeys(todayKey, lagosDateKeyFromInstant(soonest.start))
    : undefined;

  return (
    <div className="events-page">
      <Section id="events-hero" ariaLabelledBy="events-hero-heading">
        {process.env.NODE_ENV !== "production" && usedFallback && (
          <p className="ev-dev-notice">
            Showing sample events — EVENTS_ICS_URL isn&apos;t set (or the feed
            couldn&apos;t be read). This notice only shows in development.
          </p>
        )}
        <EventsHero nextEvent={soonest} daysUntilNext={daysUntilNext} />
      </Section>
      <Section id="events-calendar">
        <EventsCalendarSection events={events} gallerySlot={<EventsGalleryTeaser />} />
      </Section>
    </div>
  );
}
