// Shapes of the content admins manage in the dashboard. Must stay in step with
// the backend's responses (backend/src/content, backend/src/events) and
// docs/api-contract.md.

import type { EventCategory } from "./events";

export type ContentStatus = "draft" | "published";

export type OpportunityType =
  "internship" | "scholarship" | "job" | "competition" | "programme" | "other";

export type Opportunity = {
  id: string;
  title: string;
  organization: string;
  type: OpportunityType;
  description: string;
  applyUrl: string;
  location: string | null;
  /** YYYY-MM-DD, or null when there's no deadline. */
  deadline: string | null;
  publishedAt: string | null;
};

export type Announcement = {
  id: string;
  title: string;
  body: string;
  linkUrl: string | null;
  linkLabel: string | null;
  publishedAt: string | null;
};

export type GalleryPhoto = {
  id: string;
  title: string;
  alt: string;
  caption: string | null;
  date: string | null;
  category: string;
  size: "normal" | "tall" | "wide";
  featured: boolean;
  imageUrl: string;
};

/** Fields every admin-side record adds on top of its public shape. */
export type AdminMeta = {
  status: ContentStatus;
  createdAt: string;
  updatedAt: string;
};

export type AdminOpportunity = Opportunity & AdminMeta;
export type AdminAnnouncement = Announcement & AdminMeta;
export type AdminGalleryPhoto = GalleryPhoto & AdminMeta & { imagePublicId: string | null };

export type AdminEvent = {
  /** "draft_<id>" for drafts, "cal_<googleId>" for events in Google Calendar. */
  id: string;
  status: ContentStatus;
  title: string;
  category: EventCategory;
  description: string;
  location: string | null;
  registerUrl: string | null;
  allDay: boolean;
  /** All-day: YYYY-MM-DD (end inclusive). Timed: ISO instant. */
  start: string;
  end: string;
  /** Repeating events are listed but edited in Google Calendar itself. */
  repeating: boolean;
  calendarLink: string | null;
  updatedAt: string | null;
};

// ---------- About page: leadership tags and fixed photo spots ----------

/** tokens.css colour names a name tag can use (backend/src/team/team.dto.ts). */
export type TagColor = "pink" | "purple" | "teal" | "yellow" | "orange" | "peri";

export type TeamMember = {
  id: string;
  name: string;
  /** e.g. "Lead", "Deputy"; null on executive tags, where the tag names the role. */
  role: string | null;
  imageUrl: string | null;
};

export type TeamGroup = {
  id: string;
  kind: "executive" | "team";
  label: string;
  color: TagColor;
  members: TeamMember[];
};

export type AdminTeamMember = TeamMember & {
  groupId: string;
  imagePublicId: string | null;
  sortOrder: number;
  updatedAt: string;
};

export type AdminTeamGroup = Omit<TeamGroup, "members"> & {
  sortOrder: number;
  updatedAt: string;
  members: AdminTeamMember[];
};

/** Fixed photo spots on the site (backend/src/page-photos/page-photos.ts). */
export type PagePhotoSlot = "about-hero" | "about-eld" | "about-outreach" | "about-training";
export type PagePhoto = { imageUrl: string; alt: string };
/** Public shape: only spots that have a photo are present. */
export type PagePhotos = Partial<Record<PagePhotoSlot, PagePhoto>>;

export type AdminPagePhotoSlot = {
  slot: PagePhotoSlot;
  label: string;
  page: string;
  photo: (PagePhoto & { updatedAt: string }) | null;
};

export type SessionAdmin = { id: string; email: string; name: string };

export type UploadedImage = {
  imageUrl: string;
  imagePublicId: string;
  width: number;
  height: number;
};
