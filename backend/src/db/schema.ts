import { boolean, date, pgEnum, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// Every piece of admin-managed content is either a draft (only visible in the
// dashboard) or published (visible on the public site). The author can publish
// their own draft; there is no separate reviewer role.
export const contentStatus = pgEnum("content_status", ["draft", "published"]);

export const admins = pgTable("admins", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name").notNull(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
});

// Columns shared by every content table: status, who/when, and publish time.
const authorship = {
  status: contentStatus("status").notNull().default("draft"),
  createdById: uuid("created_by_id").references(() => admins.id, { onDelete: "set null" }),
  updatedById: uuid("updated_by_id").references(() => admins.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  publishedAt: timestamp("published_at", { withTimezone: true }),
};

export const opportunities = pgTable("opportunities", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  organization: text("organization").notNull(),
  // internship | scholarship | job | competition | programme | other (validated in the DTO)
  type: text("type").notNull(),
  description: text("description").notNull(),
  applyUrl: text("apply_url").notNull(),
  location: text("location"),
  deadline: date("deadline", { mode: "string" }),
  ...authorship,
});

export const announcements = pgTable("announcements", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  body: text("body").notNull(),
  linkUrl: text("link_url"),
  linkLabel: text("link_label"),
  ...authorship,
});

export const galleryPhotos = pgTable("gallery_photos", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  alt: text("alt").notNull(),
  caption: text("caption"),
  // Free-text display date, e.g. "March 2026" (matches the Gallery page's existing field).
  date: text("date"),
  // One of the Gallery page's category ids (eld, outreach, training, ...), validated in the DTO.
  category: text("category").notNull(),
  size: text("size").notNull().default("normal"),
  featured: boolean("featured").notNull().default(false),
  imageUrl: text("image_url").notNull(),
  imagePublicId: text("image_public_id"),
  ...authorship,
});

// Published events live in Google Calendar (the single source of truth, so edits
// made there or here never disagree). Only unpublished drafts are stored here.
export const eventDrafts = pgTable("event_drafts", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull().default(""),
  location: text("location"),
  registerUrl: text("register_url"),
  allDay: boolean("all_day").notNull().default(false),
  // Timed events: ISO instants. All-day events: YYYY-MM-DD, end inclusive.
  start: text("start").notNull(),
  end: text("end").notNull(),
  createdById: uuid("created_by_id").references(() => admins.id, { onDelete: "set null" }),
  updatedById: uuid("updated_by_id").references(() => admins.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

export type Admin = typeof admins.$inferSelect;
export type Opportunity = typeof opportunities.$inferSelect;
export type Announcement = typeof announcements.$inferSelect;
export type GalleryPhoto = typeof galleryPhotos.$inferSelect;
export type EventDraft = typeof eventDrafts.$inferSelect;
