# Engineering Ladies Initiative (ELi)

Website and web app for the Engineering Ladies Initiative (@eliunilag) — a community of
ambitious women in engineering at UNILAG.

## Repo structure

```
frontend/   Next.js (App Router) + React + TypeScript frontend (public site + /admin dashboard)
backend/    NestJS API + Neon Postgres for the admin dashboard (deployed on Render)
```

See [`frontend/README.md`](frontend/README.md) if present, or just below, for how to run
the frontend. See [`backend/README.md`](backend/README.md) for backend status.

## Running the frontend

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:3000. Other scripts (run from `frontend/`): `npm run build`,
`npm run start` (serve a production build), `npm run lint`, `npm run typecheck`. Deployed on
Vercel.

## Status

**Phase 1 (public landing page) is built** — based on the design reference and responsive at
320–1280px. The Home route (`/`) introduces ELi and links visitors to events, opportunities,
gallery and other destinations. `/programs` redirects to `/events`; the other planned routes
are listed in [`CLAUDE.md`](CLAUDE.md)'s page-ownership table with their current status.

**Admin dashboard** (`/admin`): admins log in and publish Events (synced with Google
Calendar), Opportunities, Announcements and Gallery photos, and edit the Our community page's
team tags and page photos — see
[`docs/admin-dashboard.md`](docs/admin-dashboard.md).

**Phase 2 (member auth/onboarding) and Phase 3 (feed/profile/RSVP)** have not been started.

## Docs

- [`CLAUDE.md`](CLAUDE.md) — the full project brief, page list/ownership, and rules this
  repo is built under (also [`frontend/CLAUDE.md`](frontend/CLAUDE.md) and
  [`backend/CLAUDE.md`](backend/CLAUDE.md) for folder-specific rules).
- [`docs/api-contract.md`](docs/api-contract.md) — the API contract between frontend and
  backend (admin + public content agreed; member features still draft).
- [`docs/admin-dashboard.md`](docs/admin-dashboard.md) — using the dashboard, adding admins,
  and one-time setup (Neon, Cloudinary, Google Calendar, Render, Vercel).
- [`docs/events-calendar.md`](docs/events-calendar.md) — how to add an event to the Events
  page (it reads from a shared Google Calendar).
- [`frontend/docs/decisions.md`](frontend/docs/decisions.md) — log of assumptions and
  decisions made while building the frontend.
