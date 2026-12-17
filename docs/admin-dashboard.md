# Admin dashboard: setup and use

The dashboard lives at **/admin** on the website. Admins use it to post events, opportunities,
announcements and gallery photos without editing code. This guide covers:

1. [Using the dashboard](#using-the-dashboard) (for admins)
2. [Adding an admin](#adding-an-admin) (for the tech team)
3. [One-time setup](#one-time-setup) (for the tech team)
4. [Running it locally](#running-it-locally) (for the tech team)

## Using the dashboard

- **Log in** at `/admin` with the email and password the tech team gave you. You can change
  your password under **Account**. There's no sign-up page and no "forgot password" link: if
  you're locked out, ask the tech team to reset your password.
- **Drafts and publishing.** Every item is either a **Draft**, which only admins can see, or
  **Live**, which is on the public site. You can publish your own drafts. **Unpublish** takes
  an item off the site and keeps it as a draft.
- **When changes show up.** Changes appear on the public pages within about a minute. Events
  can take up to 5 minutes, because the Events page re-reads the calendar every 5 minutes.
- **Events and Google Calendar** always match:
  - A published event is stored in the ELi Google Calendar itself.
  - Editing an event in the dashboard edits it in Google Calendar, and the other way round.
  - Repeating events are the exception. If you create one in Google Calendar, it appears in the
    dashboard with an **Edit in Google Calendar** button; change it there.
  - Event times are always Lagos time.
- **Opportunities** hide themselves the day after their deadline. You don't have to remove
  them.
- **Gallery photos** need a short description of what's in the photo. Screen-reader users hear
  that description instead of seeing the photo. Until the first photo is published, the Gallery
  page shows its coloured placeholder tiles.
- **Team** edits the name tags on the Our community page (`/team`): the executive tags at the top
  and one tag per team. Add any number of people to a tag, each with an optional photo; photos
  show as overlapping printed snapshots. Use the ↑ ↓ buttons to change the order. There are no
  drafts here: every change is live within a minute.
- **Page photos** fills the fixed photo spots on the site (for now, the About page's header photo of
  the team in merch and its three "Key moments"). A spot shows its placeholder until you save a photo, and **Remove photo**
  brings the placeholder back. Also live straight away.

## Adding an admin

You need the `DATABASE_URL` in `backend/.env`. Run these from `backend/`:

```powershell
npm run admin:create -- --email someone@example.com --name "Their Name"
```

The command prints a one-time password. Send it to the new admin privately (not in a group
chat). To give an existing admin a new password:

```powershell
npm run admin:create -- --email someone@example.com --reset
```

To remove an admin, delete their row from the `admins` table in the Neon SQL editor. Their
login stops working immediately.

## One-time setup

The pieces involved:

- **Vercel** runs the website.
- **Render** runs the API in `backend/`.
- **Neon** holds the database.
- **Cloudinary** stores the photos.
- **Google Calendar** holds the events.

Keep every secret below in the services' own settings, or in your local `backend/.env`. Never
put a secret in git or in chat.

### 1. Neon (database)

1. In the Neon project, go to **Connection details** and copy the connection string. It should
   end in `sslmode=require`. This is your `DATABASE_URL`.
2. You don't need to create any tables yourself. The API creates and updates them every time it
   starts.

### 2. Cloudinary (photos)

From the Cloudinary dashboard, go to **API Keys** and copy these three values:

- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Photos are uploaded to the `eli/gallery`, `eli/team` and `eli/pages` folders.

### 3. Google Calendar (events)

The API signs in to Google as a **service account**, a robot Google account that belongs to the
ELi project.

1. **Create the service account.**
   1. Go to <https://console.cloud.google.com>, create a project (for example "ELi website"),
      and enable the **Google Calendar API** for it.
   2. Go to **IAM & Admin > Service accounts** and create a service account. It doesn't need
      any roles.
   3. Open the service account, go to **Keys > Add key > JSON**, and download the file. Keep
      that file private.
2. **Give it access to the calendar.**
   1. In Google Calendar, open the ELi calendar's **Settings and sharing**.
   2. Under **Share with specific people**, add the service account's email address with
      **Make changes to events**.
3. **Make the calendar public**, so the Events page can read it. Under **Access permissions**,
   tick **Make available to public**.
4. **Copy the settings into the API's environment:**
   - `GOOGLE_CALENDAR_ID`: from **Integrate calendar > Calendar ID**.
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL`: the `client_email` value in the JSON file.
   - `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY`: the `private_key` value in the JSON file, kept
     exactly as written, including the `\n` characters.
5. **Copy the feed for the website.** From **Integrate calendar**, copy the **Public address in
   iCal format**. On Vercel, this is the website's `EVENTS_ICS_URL` (see
   `docs/events-calendar.md`).

Until step 4 is done, the dashboard can save event drafts but can't publish them, and it says
so.

### 4. Render (API hosting)

`render.yaml` at the repo root describes the service.

1. In Render, choose **New > Blueprint** and pick this repository.
2. Fill in the secret values it asks for (the ones from steps 1–3).
3. Set `FRONTEND_ORIGIN` to the website's address, for example `https://eli-unilag.vercel.app`.

Render runs `npm ci && npm run build`. When the service starts, it first updates the database
tables, then starts the API. On the free plan the API sleeps when nobody has used it for a
while, so the first request after that can take about a minute. The dashboard says when it's
waiting.

### 5. Vercel (website)

In the Vercel project, go to **Settings > Environment Variables** and set:

- `API_BASE_URL`: the Render service URL, for example `https://eli-api.onrender.com`, with no
  trailing slash.
- `EVENTS_ICS_URL`: from step 3.5.

Don't set `NEXT_PUBLIC_USE_MOCKS` on Vercel. That setting is for local development only.

Redeploy, then add the first admin (see [Adding an admin](#adding-an-admin)).

## Running it locally

```powershell
cd backend
copy .env.example .env
```

Fill in `.env`. You can use a separate Neon branch for development. Then start the API on
http://localhost:4000:

```powershell
npm install
npm run dev
```

In a second terminal, from `frontend/`:

```powershell
copy .env.example .env.local
```

In `.env.local`, set `API_BASE_URL=http://localhost:4000` and `NEXT_PUBLIC_USE_MOCKS=false`.
Then:

```powershell
npm run dev
```

Open http://localhost:3000/admin.

Other backend scripts:

- `npm run db:generate`: after changing `src/db/schema.ts`, writes a new SQL migration. Commit
  it.
- `npm run db:migrate`: applies migrations without starting the server.
- `npm run lint` and `npm run typecheck`.
