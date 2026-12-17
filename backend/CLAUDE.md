# CLAUDE.md — backend/

Folder-specific rules for `backend/`. The root `CLAUDE.md` has the project-wide rules (git
workflow, overall scope, security) — read that too; this file only adds what's specific to
backend work.

## Status

Built: the ELi API for the admin dashboard (approved by the team lead, 2026-12-15). NestJS 12
+ Drizzle ORM + Neon Postgres, deployed on Render (`../render.yaml`). See `README.md` for
scripts and layout, `../docs/api-contract.md` for endpoints, `../docs/admin-dashboard.md` for
setup.

## Rules

- **Scope:** admin login and the content the dashboard manages (Events, Opportunities,
  Announcements, Gallery, Team, Page photos). Member accounts / sign-up / RSVP (Phase 2/3)
  are still draft in `../docs/api-contract.md` — don't build them until the team agrees them
  there.
- **Contract first:** any new or changed endpoint or response shape is updated in
  `../docs/api-contract.md` and `../frontend/types/content.ts` in the same change, and logged
  in `../frontend/docs/decisions.md`.
- **ES modules:** NestJS 12 is ESM-only, so relative imports end in `.js`
  (`import { x } from "./x.js"`) even though the files are `.ts`.
- **Database changes:** edit `src/db/schema.ts`, run `npm run db:generate`, commit the new SQL
  in `drizzle/`. Never edit an already-committed migration. Migrations run on every start.
- **Every `/admin/*` route** uses `@UseGuards(AdminGuard)` and validates its body with a
  class-validator DTO (the global ValidationPipe strips unknown fields). Public routes return
  published content only, without internal fields.
- **Events:** Google Calendar is the single source of truth for published events — never copy
  them into the database. Keep the `[Category]` title prefix and `Register:` line conventions
  in `src/events/event-format.ts` in step with `../frontend/lib/events/ical.ts`.
- **Errors for admins** are plain-language sentences (they're shown directly in the
  dashboard); a missing integration returns 503 with a message saying what isn't set up.
- **Secrets:** never commit `.env`, keys, tokens or passwords. Variable *names* go in
  `.env.example`; real values live in Render's settings or your local `.env`.
- Same git rules as the rest of the repo: feature/chore branches, PR + review into `main`,
  show the diff before every commit.
