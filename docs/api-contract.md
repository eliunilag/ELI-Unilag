# API contract

This file describes the ELi API (`backend/`) that the website (`frontend/`) talks to.

- **Agreed and built:** the admin dashboard and the public content it publishes (Opportunities,
  Announcements, Gallery, Events). This was approved by the team lead on 2026-12-15. The
  Team tags (now on the Our community page, `/team`) and fixed page photos were added on
  2026-12-17.
- **Still draft:** the member features planned for Phase 2/3 (member sign-up, profiles, RSVP).
  These are at the bottom, marked **(draft)**. Don't build against them until the team agrees
  them.

When something changes, update this file and add a note to `frontend/docs/decisions.md`.

## Stack (agreed)

- **API:** NestJS 12 (TypeScript, ES modules) in `backend/`.
- **Database:** Postgres on [Neon](https://neon.tech), accessed with Drizzle ORM. Migrations
  live in `backend/drizzle/`.
- **Hosting:** the API runs on Render (`render.yaml`); the website stays on Vercel.
- **Images:** gallery photos are uploaded to Cloudinary.
- **Events:** Google Calendar is the only place published events are stored. The API reads and
  writes it with a Google service account.

## How the website reaches the API

- **Public pages** (Server Components) call the API directly at `API_BASE_URL`, a server-only
  variable. Responses are cached for 60 seconds.
- **The admin dashboard** runs in the browser and calls `/api/*` on the website's own domain.
  `frontend/next.config.ts` forwards those requests to the API. Because the dashboard and the API
  share a domain, the login cookie counts as first-party.
- All requests from the website go through `frontend/api/client.ts`.

## Auth (agreed)

- Only admins can log in, and there is no sign-up page. Admins are added with
  `npm run admin:create` in `backend/` (see `docs/admin-dashboard.md`).
- `POST /auth/login` checks the email and password. On success it sets an
  `eli_admin_session` cookie that lasts 12 hours. The cookie is httpOnly, SameSite=Lax, and
  Secure in production. It holds a signed JWT.
- Every `/admin/*` route requires that cookie. Without it, the API returns `401`.
- Login is rate-limited to 8 attempts per email address every 15 minutes. There is also a
  general limit of 120 requests per minute per IP address.
- Whoever writes a draft can publish it. There is no separate reviewer role.

## Errors (agreed)

Errors use NestJS's standard shape:

```json
{ "statusCode": 400, "error": "Bad Request", "message": "Readable text" }
```

For validation errors, `message` can be an array of strings. Status codes used:

- `400` invalid input
- `401` not logged in
- `404` not found
- `409` repeating calendar events, which must be edited in Google Calendar itself
- `429` too many requests
- `503` Cloudinary or Google Calendar isn't set up yet

## Data shapes (agreed)

The TypeScript types are in `frontend/types/content.ts`. Every content item has a `status` of
`"draft"` or `"published"`. Public endpoints only return published items, and they leave out
admin-only fields (who wrote it, its status).

| Shape | Fields |
| --- | --- |
| Opportunity | `id, title, organization, type, description, applyUrl, location?, deadline?` (YYYY-MM-DD), `publishedAt`. `type` is one of `internship`, `scholarship`, `job`, `competition`, `programme`, `other`. |
| Announcement | `id, title, body, linkUrl?, linkLabel?, publishedAt` |
| GalleryPhoto | `id, title, alt, caption?, date?, category, size, featured, imageUrl`. `category` uses the ids in `frontend/lib/gallery.ts`. `size` is `normal`, `tall` or `wide`. |
| AdminEvent | `id, status, title, category, description, location?, registerUrl?, allDay, start, end, repeating, calendarLink, updatedAt`. Ids look like `draft_<uuid>` or `cal_<googleId>`. All-day dates are `YYYY-MM-DD`, with an inclusive end date. Timed events use ISO date-times. |

**About page (no drafts: every change is live).**

| Shape | Fields |
| --- | --- |
| TeamGroup | `id, kind, label, color, members: TeamMember[]`. `kind` is `executive` or `team`. `color` is one of `pink`, `purple`, `teal`, `yellow`, `orange`, `peri` (tokens.css names). |
| TeamMember | `id, name, role?, imageUrl?`. `role` is e.g. "Lead" or "Deputy"; empty on executive tags. |
| AdminTeamGroup / AdminTeamMember | the above plus `sortOrder, updatedAt`; members also `groupId, imagePublicId`. |
| PagePhotos | `{ [slot]: { imageUrl, alt } }` for spots that have a photo. Slots: `about-hero`, `about-eld`, `about-outreach`, `about-training`. |
| AdminPagePhotoSlot | `slot, label, page, photo: { imageUrl, alt, updatedAt } \| null` |

The website's own `EventItem` (in `frontend/types/events.ts`) is unchanged. The Events page
still reads the calendar's iCal feed (`frontend/lib/events/ical.ts`). When the dashboard writes
an event, it uses the same conventions that page reads:

- a `[Workshop]`, `[Talk]` or `[Hangout]` prefix on the title
- a `Register: <url>` line in the description

## Endpoints (agreed)

| Endpoint | Method | Auth | Request | Response |
| --- | --- | --- | --- | --- |
| `/health` | GET | — | — | `{ ok: true }` |
| `/opportunities` | GET | — | — | `Opportunity[]`: published, deadline today or later (Lagos time) or no deadline |
| `/announcements` | GET | — | — | `Announcement[]`: published, newest first, at most 50 |
| `/gallery` | GET | — | — | `GalleryPhoto[]`: published, newest first |
| `/auth/login` | POST | — | `{ email, password }` | `{ admin }`, and sets the cookie |
| `/auth/logout` | POST | — | — | `204`, and clears the cookie |
| `/auth/me` | GET | admin | — | `{ admin: { id, email, name } }` |
| `/auth/change-password` | POST | admin | `{ currentPassword, newPassword }` (new password at least 12 characters) | `204` |
| `/admin/opportunities` | GET, POST | admin | POST takes the fields above plus an optional `status` | the list / the created item |
| `/admin/opportunities/:id` | PATCH, DELETE | admin | any subset of the fields, including `status` | the item / `204` |
| `/admin/announcements[/:id]` | same as opportunities | admin | | |
| `/admin/gallery[/:id]` | same as opportunities | admin | `imageUrl` must come from the upload endpoint | |
| `/admin/uploads/image` | POST | admin | multipart `file` (JPG, PNG or WebP, at most 10 MB); optional `?folder=gallery\|team\|pages` (default `gallery`) | `{ imageUrl, imagePublicId, width, height }` |
| `/team` | GET | — | — | `TeamGroup[]`: executives first, then teams, in the admins' order |
| `/page-photos` | GET | — | — | `PagePhotos` |
| `/admin/team` | GET | admin | — | `AdminTeamGroup[]` |
| `/admin/team/groups` | POST | admin | `{ kind, label, color }` | the created tag |
| `/admin/team/groups/:id` | PATCH, DELETE | admin | any of `label, color, kind` | the tag / `204` (deletes its people too) |
| `/admin/team/members` | POST | admin | `{ groupId, name, role?, imageUrl?, imagePublicId? }`; `imageUrl` must come from the upload endpoint | the created person |
| `/admin/team/members/:id` | PATCH, DELETE | admin | any subset of those fields (`groupId` moves them to another tag) | the person / `204` |
| `/admin/team/groups/:id/move`, `/admin/team/members/:id/move` | POST | admin | `{ direction: "up" \| "down" }` | `204` |
| `/admin/page-photos` | GET | admin | — | `AdminPagePhotoSlot[]` |
| `/admin/page-photos/:slot` | PUT, DELETE | admin | PUT: `{ imageUrl, imagePublicId?, alt }` (`imageUrl` from the upload endpoint) | `204` (DELETE brings the placeholder back) |
| `/admin/events` | GET | admin | — | `{ calendarConnected, items: AdminEvent[] }`: drafts plus calendar events from 90 days ago onwards |
| `/admin/events` | POST | admin | event fields plus an optional `status` | `AdminEvent` |
| `/admin/events/:id` | PATCH, DELETE | admin | any subset of the event fields, including `status` | `AdminEvent` / `204` |

What happens to events when their status changes:

- **Publishing a draft event** creates it in Google Calendar and deletes the draft. Its id
  changes from `draft_…` to `cal_…`.
- **Moving a published event back to drafts** saves it as a draft and removes it from the
  calendar.
- **Repeating events** made in Google Calendar are listed, but the API answers `409` if you try
  to change them. Edit those in Google Calendar.

## Member features (draft, not agreed)

These are placeholders for Phase 2/3 (member sign-up, profiles, a personalised feed, RSVP).
Nothing here is built.

```ts
type Member = {
  id: string;
  name: string;
  department: string;
  level: string;
  interests: string[];
  avatarUrl?: string;
};
```

| Endpoint (draft) | Method | Request | Response (draft) |
| --- | --- | --- | --- |
| `/members/me` | GET | member session | `Member` |
| `/events/:id/rsvp` | POST | member session | `{ "status": "confirmed" }` |
| `/auth/signup` | POST | `{ email, password, ... }` | member session |

Open questions:

- How member auth should relate to admin auth.
- Whether the public lists need pagination once there's more content.

---
*Last updated: 2026-12-15. Admin and public content: agreed. Member features: draft.*
