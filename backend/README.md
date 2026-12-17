# ELi backend

The ELi API: a NestJS 12 app (TypeScript, ES modules) with a Postgres database on Neon. It
powers the admin dashboard at `/admin` on the website, and serves the published
Opportunities, Announcements and Gallery photos to the public pages. Published events live in
Google Calendar, which the API reads and writes.

- Setup, deployment (Render) and adding admins: [`../docs/admin-dashboard.md`](../docs/admin-dashboard.md)
- Endpoints and data shapes: [`../docs/api-contract.md`](../docs/api-contract.md)
- Rules for working in this folder: [`CLAUDE.md`](CLAUDE.md)

```powershell
copy .env.example .env   # then fill it in
npm install
npm run dev              # http://localhost:4000
```

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the API and restart it when files change |
| `npm run build` / `npm start` | Build, then apply migrations and run the built API |
| `npm run db:generate` | Write a new SQL migration after changing `src/db/schema.ts` |
| `npm run db:migrate` | Apply migrations to `DATABASE_URL` |
| `npm run admin:create -- --email … --name "…"` | Add an admin (prints a one-time password); add `--reset` to reset one |
| `npm run lint` / `npm run typecheck` | Checks |

## Layout

```
src/main.ts            Entry point (cookies, validation, CORS)
src/db/                Drizzle schema + database connection
src/auth/              Admin login, session cookie, AdminGuard
src/content/           Opportunities, Announcements, Gallery (public + admin routes)
src/team/              About page name tags (public + admin routes)
src/page-photos/       Fixed photo spots, e.g. About key moments (public + admin routes)
src/uploads/           Cloudinary image uploads
src/events/            Google Calendar sync for events
src/scripts/           migrate + create-admin command-line scripts
drizzle/               SQL migrations (generated, committed)
```
