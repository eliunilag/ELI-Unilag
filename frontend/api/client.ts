import type { EventCategory } from "@/types/events";
import type {
  AdminAnnouncement,
  AdminEvent,
  AdminGalleryPhoto,
  AdminOpportunity,
  AdminPagePhotoSlot,
  AdminTeamGroup,
  AdminTeamMember,
  Announcement,
  GalleryPhoto,
  Opportunity,
  PagePhotos,
  PagePhotoSlot,
  SessionAdmin,
  TagColor,
  TeamGroup,
  UploadedImage,
} from "@/types/content";
import { mockAnnouncements, mockGalleryPhotos, mockOpportunities } from "./mock/content";
import { mockPagePhotos, mockTeam } from "./mock/team";

// The ONE place the website talks to the ELi API (see root CLAUDE.md "API rules").
//
// - Public pages (Server Components) read published content straight from the
//   API at API_BASE_URL, cached for a minute.
// - The admin dashboard (in the browser) calls /api/*, which next.config.ts
//   proxies to the API. Same origin, so the login cookie stays first-party.
// - With NEXT_PUBLIC_USE_MOCKS=true, public reads return local samples instead.

const useMocks = process.env.NEXT_PUBLIC_USE_MOCKS === "true";

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

async function readError(res: Response): Promise<ApiError> {
  try {
    const body = (await res.json()) as { message?: string | string[] };
    const message = Array.isArray(body.message) ? body.message.join(" ") : body.message;
    if (message) return new ApiError(message, res.status);
  } catch {
    // Not the API's JSON: the proxy couldn't reach it (asleep on Render, or down).
    if (res.status >= 500) {
      return new ApiError(
        "The server is waking up or unreachable. Wait a moment and try again.",
        res.status,
      );
    }
  }
  return new ApiError(`Something went wrong (error ${res.status}). Please try again.`, res.status);
}

// ---------- Public, read-only (server side) ----------

async function getPublic<T>(path: string, mock: T, empty: T): Promise<T> {
  if (useMocks) return mock;
  try {
    const base = process.env.API_BASE_URL;
    if (!base) throw new Error("API_BASE_URL isn't set, so published content can't be loaded.");
    const res = await fetch(`${base}${path}`, { next: { revalidate: 60 } });
    if (!res.ok) throw await readError(res);
    return (await res.json()) as T;
  } catch (error) {
    // During `next build` the API may be asleep (Render free plan). Don't fail
    // the deploy: start empty, and the page refreshes within a minute.
    if (process.env.NEXT_PHASE === "phase-production-build") {
      console.warn(`[api] ${path} unavailable during build; starting empty.`, error);
      return empty;
    }
    throw error;
  }
}

export const getOpportunities = () =>
  getPublic<Opportunity[]>("/opportunities", mockOpportunities, []);
export const getAnnouncements = () =>
  getPublic<Announcement[]>("/announcements", mockAnnouncements, []);
export const getGalleryPhotos = () => getPublic<GalleryPhoto[]>("/gallery", mockGalleryPhotos, []);
export const getTeam = () => getPublic<TeamGroup[]>("/team", mockTeam, []);
export const getPagePhotos = () => getPublic<PagePhotos>("/page-photos", mockPagePhotos, {});

// ---------- Admin (browser, via the /api proxy) ----------

async function adminRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api${path}`, {
      ...init,
      credentials: "same-origin",
      headers:
        init.body && !(init.body instanceof FormData)
          ? { "Content-Type": "application/json", ...init.headers }
          : init.headers,
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }
  if (!res.ok) throw await readError(res);
  return (res.status === 204 ? undefined : await res.json()) as T;
}

const json = (body: unknown) => JSON.stringify(body);

export const adminAuth = {
  me: () => adminRequest<{ admin: SessionAdmin }>("/auth/me"),
  login: (email: string, password: string) =>
    adminRequest<{ admin: SessionAdmin }>("/auth/login", {
      method: "POST",
      body: json({ email, password }),
    }),
  logout: () => adminRequest<void>("/auth/logout", { method: "POST" }),
  changePassword: (currentPassword: string, newPassword: string) =>
    adminRequest<void>("/auth/change-password", {
      method: "POST",
      body: json({ currentPassword, newPassword }),
    }),
};

export type AdminResourceName = "opportunities" | "announcements" | "gallery" | "events";

export type AdminRecord = {
  opportunities: AdminOpportunity;
  announcements: AdminAnnouncement;
  gallery: AdminGalleryPhoto;
  events: AdminEvent;
};

export type AdminList<K extends AdminResourceName> = {
  items: AdminRecord[K][];
  /** Events only: false until Google Calendar is connected (drafts still work). */
  calendarConnected?: boolean;
};

/** Field values sent when creating/updating; validated again by the API. */
export type AdminInput = Record<string, string | boolean | null | EventCategory>;

export const adminContent = {
  async list<K extends AdminResourceName>(resource: K): Promise<AdminList<K>> {
    const data = await adminRequest<AdminRecord[K][] | AdminList<K>>(`/admin/${resource}`);
    return Array.isArray(data) ? { items: data } : data;
  },
  create: <K extends AdminResourceName>(resource: K, input: AdminInput) =>
    adminRequest<AdminRecord[K]>(`/admin/${resource}`, { method: "POST", body: json(input) }),
  update: <K extends AdminResourceName>(resource: K, id: string, input: AdminInput) =>
    adminRequest<AdminRecord[K]>(`/admin/${resource}/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: json(input),
    }),
  remove: (resource: AdminResourceName, id: string) =>
    adminRequest<void>(`/admin/${resource}/${encodeURIComponent(id)}`, { method: "DELETE" }),
  uploadImage(file: File, folder: UploadFolder = "gallery") {
    const form = new FormData();
    form.append("file", file);
    return adminRequest<UploadedImage>(`/admin/uploads/image?folder=${folder}`, {
      method: "POST",
      body: form,
    });
  },
};

/** Cloudinary folder an upload goes to (backend/src/uploads/cloudinary.service.ts). */
export type UploadFolder = "gallery" | "team" | "pages";

export type TeamGroupInput = { kind?: TeamGroup["kind"]; label?: string; color?: TagColor };
export type TeamMemberInput = {
  groupId?: string;
  name?: string;
  role?: string | null;
  imageUrl?: string | null;
  imagePublicId?: string | null;
};
type Direction = "up" | "down";

/** About page leadership tags. Changes go live straight away (no drafts). */
export const adminTeam = {
  list: () => adminRequest<AdminTeamGroup[]>("/admin/team"),
  createGroup: (input: TeamGroupInput) =>
    adminRequest<AdminTeamGroup>("/admin/team/groups", { method: "POST", body: json(input) }),
  updateGroup: (id: string, input: TeamGroupInput) =>
    adminRequest<AdminTeamGroup>(`/admin/team/groups/${id}`, {
      method: "PATCH",
      body: json(input),
    }),
  removeGroup: (id: string) => adminRequest<void>(`/admin/team/groups/${id}`, { method: "DELETE" }),
  moveGroup: (id: string, direction: Direction) =>
    adminRequest<void>(`/admin/team/groups/${id}/move`, {
      method: "POST",
      body: json({ direction }),
    }),
  createMember: (input: TeamMemberInput) =>
    adminRequest<AdminTeamMember>("/admin/team/members", { method: "POST", body: json(input) }),
  updateMember: (id: string, input: TeamMemberInput) =>
    adminRequest<AdminTeamMember>(`/admin/team/members/${id}`, {
      method: "PATCH",
      body: json(input),
    }),
  removeMember: (id: string) =>
    adminRequest<void>(`/admin/team/members/${id}`, { method: "DELETE" }),
  moveMember: (id: string, direction: Direction) =>
    adminRequest<void>(`/admin/team/members/${id}/move`, {
      method: "POST",
      body: json({ direction }),
    }),
};

/** Fixed photo spots (e.g. the About page's key moments). Changes go live straight away. */
export const adminPagePhotos = {
  list: () => adminRequest<AdminPagePhotoSlot[]>("/admin/page-photos"),
  set: (
    slot: PagePhotoSlot,
    input: { imageUrl: string; imagePublicId: string | null; alt: string },
  ) => adminRequest<void>(`/admin/page-photos/${slot}`, { method: "PUT", body: json(input) }),
  clear: (slot: PagePhotoSlot) =>
    adminRequest<void>(`/admin/page-photos/${slot}`, { method: "DELETE" }),
};
