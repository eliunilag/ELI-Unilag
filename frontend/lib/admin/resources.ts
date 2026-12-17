import type { AdminInput, AdminRecord, AdminResourceName, UploadFolder } from "@/api/client";
import type {
  AdminAnnouncement,
  AdminEvent,
  AdminGalleryPhoto,
  AdminOpportunity,
} from "@/types/content";
import { GALLERY_CATEGORIES } from "@/lib/gallery";

// What each dashboard section edits: its form fields, how a saved record turns
// into form values and back, and how it's summarised in the list. The shared
// AdminContentManager component renders any of these.

export type FieldType =
  "text" | "textarea" | "url" | "date" | "select" | "checkbox" | "image" | "eventTimes";

export type FieldConfig = {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  hint?: string;
  minLength?: number;
  maxLength?: number;
  options?: { value: string; label: string }[];
  /** Image fields: the Cloudinary folder uploads go to (default "gallery"). */
  folder?: UploadFolder;
};

export type FormValues = Record<string, string | boolean>;

export type ResourceConfig<K extends AdminResourceName = AdminResourceName> = {
  name: K;
  singular: string;
  plural: string;
  intro: string;
  publicHref: string;
  fields: FieldConfig[];
  empty: () => FormValues;
  toForm: (item: AdminRecord[K]) => FormValues;
  toInput: (values: FormValues) => AdminInput;
  summary: (item: AdminRecord[K]) => { title: string; meta: string[]; imageUrl?: string };
  /** Extra checks beyond per-field rules; returns field name -> message. */
  validate?: (values: FormValues) => Record<string, string>;
};

// ---------- Lagos time (UTC+1 all year, no daylight saving) ----------

/** ISO instant -> "YYYY-MM-DDTHH:mm" as shown on a Lagos clock (for datetime-local inputs). */
export function toLagosInput(iso: string): string {
  if (!iso) return "";
  return new Date(Date.parse(iso) + 3_600_000).toISOString().slice(0, 16);
}

/** "YYYY-MM-DDTHH:mm" typed as Lagos time -> ISO instant with offset. */
export function fromLagosInput(local: string): string {
  return `${local}:00+01:00`;
}

const lagosDate = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const lagosDateTime = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Africa/Lagos",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

/** Today's date on a Lagos calendar, as YYYY-MM-DD. */
export function todayInLagos(): string {
  return new Date(Date.now() + 3_600_000).toISOString().slice(0, 10);
}

export function formatDateKey(key: string): string {
  return lagosDate.format(new Date(`${key}T12:00:00+01:00`));
}

/** ISO instant -> date only, on a Lagos calendar, e.g. "15 Dec 2026". */
export function formatInstantDate(iso: string): string {
  return lagosDate.format(new Date(iso));
}

export function formatInstant(iso: string): string {
  return lagosDateTime.format(new Date(iso));
}

const str = (v: string | boolean | undefined) => (typeof v === "string" ? v.trim() : "");
const orNull = (v: string | boolean | undefined) => str(v) || null;

// ---------- Sections ----------

const OPPORTUNITY_TYPES = [
  { value: "internship", label: "Internship" },
  { value: "scholarship", label: "Scholarship" },
  { value: "job", label: "Job" },
  { value: "competition", label: "Competition" },
  { value: "programme", label: "Programme" },
  { value: "other", label: "Other" },
];

const opportunities: ResourceConfig<"opportunities"> = {
  name: "opportunities",
  singular: "opportunity",
  plural: "Opportunities",
  intro:
    "Internships, scholarships and other openings for members. Past-deadline posts hide themselves.",
  publicHref: "/opportunities",
  fields: [
    { name: "title", label: "Title", type: "text", required: true, minLength: 2, maxLength: 140 },
    {
      name: "organization",
      label: "Organisation",
      type: "text",
      required: true,
      minLength: 2,
      maxLength: 140,
    },
    { name: "type", label: "Type", type: "select", required: true, options: OPPORTUNITY_TYPES },
    {
      name: "description",
      label: "Description",
      type: "textarea",
      required: true,
      minLength: 10,
      maxLength: 4000,
      hint: "Who it's for, what it offers, and anything applicants need.",
    },
    {
      name: "applyUrl",
      label: "Apply link",
      type: "url",
      required: true,
      hint: "Starts with https://",
    },
    {
      name: "location",
      label: "Location",
      type: "text",
      maxLength: 140,
      hint: "e.g. Lagos or Remote.",
    },
    {
      name: "deadline",
      label: "Deadline",
      type: "date",
      hint: "It disappears from the site after this day.",
    },
  ],
  empty: () => ({
    title: "",
    organization: "",
    type: "internship",
    description: "",
    applyUrl: "",
    location: "",
    deadline: "",
  }),
  toForm: (o: AdminOpportunity) => ({
    title: o.title,
    organization: o.organization,
    type: o.type,
    description: o.description,
    applyUrl: o.applyUrl,
    location: o.location ?? "",
    deadline: o.deadline ?? "",
  }),
  toInput: (v) => ({
    title: str(v.title),
    organization: str(v.organization),
    type: str(v.type),
    description: str(v.description),
    applyUrl: str(v.applyUrl),
    location: orNull(v.location),
    deadline: orNull(v.deadline),
  }),
  summary: (o) => ({
    title: o.title,
    meta: [
      o.organization,
      OPPORTUNITY_TYPES.find((t) => t.value === o.type)?.label ?? o.type,
      o.deadline ? `Deadline ${formatDateKey(o.deadline)}` : "No deadline",
      // Matches the API: past-deadline posts stay "live" but the site hides them.
      o.deadline && o.deadline < todayInLagos() ? "Past deadline, hidden on the site" : "",
    ].filter(Boolean),
  }),
};

const announcements: ResourceConfig<"announcements"> = {
  name: "announcements",
  singular: "announcement",
  plural: "Announcements",
  intro: "News for the Latest updates page, newest first.",
  publicHref: "/updates",
  fields: [
    {
      name: "title",
      label: "Headline",
      type: "text",
      required: true,
      minLength: 2,
      maxLength: 140,
    },
    {
      name: "body",
      label: "Message",
      type: "textarea",
      required: true,
      minLength: 2,
      maxLength: 4000,
    },
    { name: "linkUrl", label: "Link", type: "url", hint: "Starts with https://" },
    {
      name: "linkLabel",
      label: "Link text",
      type: "text",
      maxLength: 60,
      hint: 'e.g. "Register now". Defaults to "Read more".',
    },
  ],
  empty: () => ({ title: "", body: "", linkUrl: "", linkLabel: "" }),
  toForm: (a: AdminAnnouncement) => ({
    title: a.title,
    body: a.body,
    linkUrl: a.linkUrl ?? "",
    linkLabel: a.linkLabel ?? "",
  }),
  toInput: (v) => ({
    title: str(v.title),
    body: str(v.body),
    linkUrl: orNull(v.linkUrl),
    linkLabel: orNull(v.linkLabel),
  }),
  summary: (a) => ({
    title: a.title,
    meta: [a.body.length > 90 ? `${a.body.slice(0, 90)}…` : a.body],
  }),
};

const SIZES = [
  { value: "normal", label: "Normal" },
  { value: "wide", label: "Wide" },
  { value: "tall", label: "Tall" },
];

const gallery: ResourceConfig<"gallery"> = {
  name: "gallery",
  singular: "photo",
  plural: "Gallery",
  intro: "Photos for the Gallery page. Featured photos also appear in the highlights row.",
  publicHref: "/gallery",
  fields: [
    {
      name: "image",
      label: "Photo",
      type: "image",
      required: true,
      hint: "JPG, PNG or WebP, up to 10 MB.",
    },
    { name: "title", label: "Title", type: "text", required: true, minLength: 2, maxLength: 140 },
    {
      name: "alt",
      label: "Describe the photo",
      type: "text",
      required: true,
      minLength: 3,
      maxLength: 300,
      hint: 'What\'s in it, for people using screen readers, e.g. "Members building a robot arm".',
    },
    {
      name: "category",
      label: "Event",
      type: "select",
      required: true,
      options: GALLERY_CATEGORIES.map((c) => ({ value: c.id, label: c.label })),
    },
    { name: "caption", label: "Caption", type: "textarea", maxLength: 500 },
    { name: "date", label: "Date", type: "text", maxLength: 60, hint: 'e.g. "March 2026".' },
    { name: "size", label: "Tile shape", type: "select", options: SIZES },
    { name: "featured", label: "Feature in highlights", type: "checkbox" },
  ],
  empty: () => ({
    imageUrl: "",
    imagePublicId: "",
    title: "",
    alt: "",
    category: GALLERY_CATEGORIES[0].id,
    caption: "",
    date: "",
    size: "normal",
    featured: false,
  }),
  toForm: (p: AdminGalleryPhoto) => ({
    imageUrl: p.imageUrl,
    imagePublicId: p.imagePublicId ?? "",
    title: p.title,
    alt: p.alt,
    category: p.category,
    caption: p.caption ?? "",
    date: p.date ?? "",
    size: p.size,
    featured: p.featured,
  }),
  toInput: (v) => ({
    imageUrl: str(v.imageUrl),
    imagePublicId: orNull(v.imagePublicId),
    title: str(v.title),
    alt: str(v.alt),
    category: str(v.category),
    caption: orNull(v.caption),
    date: orNull(v.date),
    size: str(v.size) || "normal",
    featured: v.featured === true,
  }),
  summary: (p) => ({
    title: p.title,
    meta: [
      GALLERY_CATEGORIES.find((c) => c.id === p.category)?.label ?? p.category,
      p.featured ? "Featured" : "",
    ].filter(Boolean),
    imageUrl: p.imageUrl,
  }),
  validate: (v): Record<string, string> =>
    str(v.imageUrl) ? {} : { image: "Upload a photo first." },
};

const EVENT_CATEGORIES = [
  { value: "workshop", label: "Workshop" },
  { value: "talk", label: "Talk" },
  { value: "hangout", label: "Hangout" },
];

const events: ResourceConfig<"events"> = {
  name: "events",
  singular: "event",
  plural: "Events",
  intro:
    "Published events go straight into the ELi Google Calendar, which feeds the Events page. Edits made in Google Calendar show up here too.",
  publicHref: "/events",
  fields: [
    {
      name: "title",
      label: "Event name",
      type: "text",
      required: true,
      minLength: 2,
      maxLength: 140,
    },
    { name: "category", label: "Type", type: "select", required: true, options: EVENT_CATEGORIES },
    { name: "times", label: "When (Lagos time)", type: "eventTimes", required: true },
    {
      name: "location",
      label: "Venue",
      type: "text",
      maxLength: 200,
      hint: "e.g. Faculty of Engineering, Room 5.",
    },
    { name: "registerUrl", label: "Registration link", type: "url", hint: "Starts with https://" },
    { name: "description", label: "Description", type: "textarea", maxLength: 4000 },
  ],
  empty: () => ({
    title: "",
    category: "workshop",
    allDay: false,
    start: "",
    end: "",
    location: "",
    registerUrl: "",
    description: "",
  }),
  toForm: (e: AdminEvent) => ({
    title: e.title,
    category: e.category,
    allDay: e.allDay,
    start: e.allDay ? e.start : toLagosInput(e.start),
    end: e.allDay ? e.end : toLagosInput(e.end),
    location: e.location ?? "",
    registerUrl: e.registerUrl ?? "",
    description: e.description,
  }),
  toInput: (v) => {
    const allDay = v.allDay === true;
    return {
      title: str(v.title),
      category: str(v.category),
      allDay,
      start: allDay ? str(v.start) : fromLagosInput(str(v.start)),
      end: allDay ? str(v.end) : fromLagosInput(str(v.end)),
      location: orNull(v.location),
      registerUrl: orNull(v.registerUrl),
      description: str(v.description),
    };
  },
  summary: (e) => ({
    title: e.title,
    meta: [
      EVENT_CATEGORIES.find((c) => c.value === e.category)?.label ?? e.category,
      e.allDay
        ? e.start === e.end
          ? `${formatDateKey(e.start)}, all day`
          : `${formatDateKey(e.start)} – ${formatDateKey(e.end)}`
        : formatInstant(e.start),
      e.repeating ? "Repeats" : "",
    ].filter(Boolean),
  }),
  validate: (v): Record<string, string> => {
    const start = str(v.start);
    const end = str(v.end);
    if (!start || !end) return { times: "Add a start and an end." };
    if (v.allDay === true ? end < start : end <= start) {
      return {
        times:
          v.allDay === true
            ? "The end date can't be before the start date."
            : "The event has to end after it starts.",
      };
    }
    return {};
  },
};

export const ADMIN_RESOURCES = { opportunities, announcements, gallery, events } as const;

/** Per-field checks with plain-language messages, run before anything is sent. */
export function validateForm(
  config: Pick<ResourceConfig, "fields" | "validate">,
  values: FormValues,
): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of config.fields) {
    if (field.type === "image" || field.type === "eventTimes" || field.type === "checkbox")
      continue;
    const value = str(values[field.name]);
    if (!value) {
      if (field.required) errors[field.name] = `${field.label} is required.`;
      continue;
    }
    if (field.minLength && value.length < field.minLength) {
      errors[field.name] = `${field.label} needs at least ${field.minLength} characters.`;
    } else if (field.maxLength && value.length > field.maxLength) {
      errors[field.name] = `${field.label} can be at most ${field.maxLength} characters.`;
    } else if (field.type === "url" && !/^https?:\/\/[^\s.]+\.[^\s]+$/i.test(value)) {
      errors[field.name] = "Use a full web address starting with https://";
    }
  }
  return { ...errors, ...(config.validate?.(values) ?? {}) };
}
