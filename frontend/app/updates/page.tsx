import type { Metadata } from "next";
import Section from "@/components/Section";
import AnnouncementsList from "@/components/AnnouncementsList";
import { getAnnouncements } from "@/api/client";
import "@/styles/listings.css";

export const metadata: Metadata = { title: "Latest updates — ELi" };

// Published from the admin dashboard; refreshed at most a minute later.
export const revalidate = 60;

export default async function UpdatesPage() {
  const items = await getAnnouncements();
  return (
    <Section id="updates" ariaLabelledBy="updates-title">
      <div className="section__head">
        <h1 className="display" id="updates-title">
          Latest updates
        </h1>
        <p className="section__lede">News and announcements from the ELi team.</p>
      </div>
      <AnnouncementsList items={items} />
    </Section>
  );
}
