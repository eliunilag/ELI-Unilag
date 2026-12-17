# Decisions log

- **Contact typography now uses the shared site fonts.** The page previously loaded Bricolage
  Grotesque and DM Sans, which made it feel separate from Home, About and Gallery. It now uses
  the shared `--display` and `--text` tokens while retaining its page-specific colors/layout.
- **Events typography now uses the shared site fonts too.** It previously loaded the same
  Bricolage/DM Sans pair as Contact, so both routes now follow Home, About and Gallery.

- **Homepage and navigation simplify destinations.** Programmes and events share the `/events`
  destination, and the old `/programs` path permanently redirects there. Gallery replaces
  Programmes in the header and home hub; mobile and footer links now use `/contact`.

- **Reference folder was missing.** The brief pointed at `reference/` in the repo, but the
  working directory was empty. Fetched the live template's actual source (`index.html`,
  `styles.css`, `main.js`, all 18 SVGs, `Nightydemo.otf`) from
  https://clinquant-zabaione-6284e2.netlify.app and committed it verbatim under `reference/`
  so it matches the brief's assumption and stays read-only ground truth.

- **Nightly font license.** `public/assets/fonts/Nightydemo.otf` is a demo build. Added a
  `TODO(license)` comment at the `@font-face` declaration in `src/styles/effects.css` —
  confirm a licensed copy with the designer before shipping to production.

- **Mobile menu is new UI, not in the reference.** The reference template has no hamburger
  menu (nav links are simply hidden under 860px with no replacement). Built one per the
  mobile-parity rule (`Header.tsx` + `MobileMenu.tsx`): a dropdown panel with the three nav
  links + Join button, Escape/outside-tap/link-tap to close, `aria-expanded`/`aria-controls`,
  focus returned to the toggle button on close. **Needs design sign-off** — flagging for the
  UI/UX designer as instructed.

- **Header layout at 320–375px needed to wrap.** The brand rule fixes the horizontal logo at
  a 200px minimum, and the new menu button needs a 44px tap target. Logo(200) + Join button +
  menu button(44) cannot fit on one line at a 320px viewport no matter how tight the spacing
  gets. Fixed by grouping the Join button + menu button in a `.nav__actions` wrapper and
  letting `.nav` wrap (`flex-wrap: wrap`), so at ≥376px everything stays on one row (unchanged
  from the reference), and only at the narrowest phones does the actions group drop to its own
  row, right-aligned under the logo. No element shrinks below its spec'd minimum.

- **Pillar grid overflow at 320px.** The mobile pillar layout (`116px 1fr` grid, blob +
  heading/paragraph) let an unbreakable single-word heading (e.g. "Education") force the
  `1fr` text column past its available width — a classic CSS Grid implicit-min-size bug, not
  a copy issue. Fixed with `minmax(0, 1fr)` plus `min-width: 0` / `overflow-wrap: break-word`
  on the pillar heading/paragraph.

- **Types/mock API (`src/types`, `src/api/mock`) deferred to Phase 2.** The brief drafts
  `Member`/`Opportunity`/`EventItem` and permits thin mock data, but nothing in the Phase 1
  landing page consumes them, and writing sample "members"/"events" data with no real content
  behind it risked inventing placeholder people/events ahead of scope. Will scaffold these
  when Phase 2 (auth/onboarding) starts.

- **Tooling versions.** Vite pinned to `^7.1.0` (Vite 8 doesn't yet satisfy
  `@vitejs/plugin-react`'s peer range); React 19.3 (newer than the "18 or newer" floor);
  Tailwind v4 via `@tailwindcss/vite`, with the Tailwind theme (`src/index.css` `@theme`
  block) reading every color/font/spacing value from `tokens.css` custom properties rather
  than hardcoding — so the designer's tokens file stays the single source of truth.

- **Git commits.** Per the user's explicit choice, no commits have been made yet (no git
  identity was configured in this fresh repo, and git config was not changed). All work sits
  uncommitted on the `feature/landing-page` branch for the user to review and commit.

## Next.js migration (`chore/nextjs-migration`)

- **Framework switch.** Converted from Vite + React Router to Next.js 16 (App Router),
  per the team's decision to deploy on Vercel. `src/` is gone; code now lives in `app/`
  (routes) and `components/` (shared UI) at the `frontend/` root, matching Next's convention.
  `public/assets/` is unchanged — Next serves `public/` the same way Vite did.

- **No visual changes.** `styles/tokens.css` and `styles/effects.css` were moved, not edited.
  Fonts still load exactly as before: Google Fonts via a `<link>` in the root layout's
  `<head>` (not `next/font/google`, to avoid Next's font loader renaming the font-family and
  needing a `tokens.css` edit), and `Nightydemo.otf` via the same `@font-face` rule, served
  from `public/assets/fonts/`. Verified computed styles (font sizes, shadows, colors) and the
  sticker drag/shuffle, ribbon, and mobile menu all match the pre-migration build exactly.

- **One route per planned page.** Home (`/`) is the full existing landing page. The other 13
  planned pages (About, Team, Programs, Events, Opportunities, Resources, Latest updates
  → `/updates`, Join us → `/join`, Gallery, Sponsors, Contact and FAQ → `/contact-faq`, Login,
  Admin) are placeholder routes using a shared `PagePlaceholder` component — none of them had
  a design or content spec, so building anything beyond "coming soon" would be inventing
  scope. "Contact and FAQ" was listed as one planned page, so it got one route, not two.

- **Header nav links kept pointing at the home-page anchors** (`/#about`, `/#departments`,
  `/#teams`, `/#join`) via `next/link`, not the new placeholder pages — e.g. the Join button
  still opens the real, fully-built Join panel on the home page, not the `/join` placeholder.
  The `/join` route exists (per "one route per planned page") but isn't linked from nav, so
  nothing regresses. The logo now links to `/#top` so it still "scrolls to the top" from any
  page.

- **`"use client"` boundaries.** Only components using hooks/refs/browser APIs are marked
  client components: `Header`, `MobileMenu` (via Header; no hooks of its own but tightly
  coupled), `StickerSheet`, `Ribbon`. Everything else (`Button`, `Section`, `Pillar`,
  `TeamTag`, the section components, `Footer`, `PagePlaceholder`) stays a plain Server
  Component — Next renders them fine either way, and this keeps the client bundle smaller.

- **TypeScript pinned to `^6.0.3`**, not the new `latest` (TypeScript 7, the native/Go
  compiler). `eslint-config-next@16`'s peer range is `>=4.8.4 <6.1.0`, so TS 7 isn't supported
  by Next's lint config yet.

- **ESLint config uses `eslint-config-next`'s native flat-config exports**
  (`eslint-config-next/core-web-vitals`, `eslint-config-next/typescript`) directly, not
  `@eslint/eslintrc`'s `FlatCompat` — the older compat-shim approach crashed with a circular
  JSON error against this version of the package. `@next/next/no-img-element` is disabled
  project-wide (small decorative SVGs stay plain `<img>`, matching the original design, not
  `next/image`), and one `@next/next/no-page-custom-font` warning on the root layout's font
  `<link>` is suppressed inline — that rule predates the App Router's single shared layout.

- **`.env.example` vars renamed** `VITE_*` → `NEXT_PUBLIC_*` (Next only exposes
  `NEXT_PUBLIC_`-prefixed vars to the browser). No code reads them yet (Phase 2 still).

- **`AGENTS.md`** at `frontend/` root is auto-generated by `next dev`/`next build` itself
  (new in Next 16) and kept tracked in git per its own instructions, so it doesn't show as an
  uncommitted change on every run.

## Documentation overhaul (team onboarding)

- **`backend/README.md` was stale** — still referenced `frontend/src/api/mock/`,
  `frontend/src/types/`, and `VITE_*` env vars from before the Next.js migration. Missed
  during that migration since it's outside `frontend/`. Fixed to match current paths
  (`frontend/api/mock/`, `frontend/types/`, `NEXT_PUBLIC_*`) and point at
  `docs/api-contract.md`.
- **Single API client file named now, not yet created.** Root `CLAUDE.md` now names
  `frontend/api/client.ts` as the one required entry point for all mock data reads (plus
  `frontend/types/` and `frontend/api/mock/`), extending the earlier "deferred to Phase 2"
  decision above — naming the exact path now (instead of just "api functions") gives a new
  teammate's Claude a concrete target instead of inventing its own structure, without
  actually scaffolding unused code ahead of a page needing it.
- **`docs/api-contract.md` created at the repo root** (not under `frontend/docs/`), since the
  contract is cross-cutting between `frontend/` and `backend/` — both `CLAUDE.md`s point to
  it. Filled with placeholder/draft endpoint names and `Member`/`Opportunity`/`EventItem`
  shapes based on what Phase 2/3 are expected to need, explicitly marked as unagreed
  guesses for the team to confirm, rename, or replace — not a spec to build against.
- **`frontend/CLAUDE.md` and `backend/CLAUDE.md` added** — folder-scoped rules only, each
  pointing back to the root `CLAUDE.md` for anything cross-cutting (git workflow, security),
  so a contributor working in just one folder doesn't have to read the whole root file to
  find what applies to them.
- **Page-ownership table added to root `CLAUDE.md`**, owners left blank for the team to fill
  in as pages are claimed.
- **Reduced motion was already handled** (`effects.css`, global `prefers-reduced-motion`
  block) from the original reference template — this pass only documented the existing rule
  in `CLAUDE.md`, nothing in the CSS changed.

## Contact page (`feature/contact-page`)

- **Built at the existing `/contact-faq` route**, not a new `/contact` route — that's the
  page already in the plan (CLAUDE.md's page table lists "Contact and FAQ" as one page).
  This build only covers the Contact design given; no FAQ content exists yet. Someone adding
  FAQ later can extend this same page, or the team can decide to split the route — flagging
  this rather than deciding it myself.
- **New shared `frontend/config/siteConfig.ts`**, holding `contact.generalEmail`,
  `contact.sponsorshipEmail` (both placeholder addresses on the `.example` TLD — reserved by
  RFC 2606, guaranteed not to resolve to a real domain, so obviously placeholder, but still a
  syntactically valid address so the `mailto:` link works end to end today) and
  `contact.whatsappUrl` (reused the real link already hardcoded in `Hero.tsx`/`JoinSection.tsx`
  — did not touch those files, so the link now lives in three places; worth a follow-up to
  point them at `siteConfig` too, out of scope for this page).
- **Page-level CSS variables, not shared tokens** (`frontend/styles/contact.css`, scoped
  under `.contact-page`): cream background, plum ink, muted text, raspberry accent, blush,
  butter yellow. None of these match `tokens.css` exactly — closest was `--pink: #de3054`
  vs. the design's decoration accent `#DE3054` (identical, but the design's *button* accent
  `#C8284B` is a separate, darker raspberry, so neither reuses the shared token to avoid
  mixing two different pinks under one name). Flagged for the team/designer to decide whether
  any of these join `tokens.css`.
- **Own font pair via `next/font/google`** (Bricolage Grotesque / DM Sans), scoped to this
  page only, distinct from the site's shared Nightly/Space Grotesk — doesn't touch the root
  layout's font setup or `tokens.css`'s `--display`/`--text`.
- **Sticker row reuses existing site assets** (`hardhat.svg`, `gear-pink.svg`,
  `sparkle-fat.svg`, `wrench.svg`, `goggles.svg` from `public/assets/img/`) instead of
  inlining the reference design's own hand-drawn SVG paths — keeps this page visually
  consistent with the rest of the real site rather than copying the mockup's placeholder
  icon style verbatim.
- **`HeartIcon` and `CogDotIcon` added to the shared `icons.tsx`**, following the existing
  pattern there (`WhatsAppIcon`, `MenuIcon`) — small, generically reusable, not Contact-only.
- **No "sent" confirmation state** — the brief explicitly said not to fake one (no backend
  yet). "Write the email" is a real `mailto:` link with subject/body prefilled from the
  selected topic, name, and message; "Writing to" shows the actual (placeholder) address.
- **Contrast checked**: muted text `#6B4A57` on cream `#FFF6F4` ≈ 7.2:1; white button text on
  the raspberry button `#C8284B` ≈ 5.4:1. Both clear 4.5:1.

### Follow-up: pill removed, corner sticker fixed, icon colors corrected

- **"Contact ELi" pill removed** from `ContactIntro.tsx` per request — `<h1>` is now the
  first element in the left column. `.cp-pill` CSS removed (now unused); `CogDotIcon` import
  dropped from `ContactIntro.tsx` (still used in `ContactFormCard.tsx`'s button).
- **Corner heart sticker rebuilt** to match spec exactly: 58×58px circle, 3px white ring,
  `0 6px 14px rgba(59,31,43,.16)` shadow, 14° tilt, same `cp-bob` animation and
  hover/`:active`-straighten-and-scale behavior as the five hero stickers (reduced-motion
  already covered by the existing global rule).
- **`HeartIcon` extended with optional `fill`/`stroke`/`strokeWidth` props** (default
  unchanged: `fill="currentColor"`, no stroke) so it can render both the plain-fill version
  and the filled+outlined sticker version without duplicating markup.
- **Two more fill/stroke mismatches found and fixed while comparing against the design
  file**: the "Sponsors and partners" heart icon and the "Not sure where to start?" sparkle
  icon were rendering as a flat raspberry fill with no outline; the design file has both
  filled (`#DE3054` heart / `#F2C14E` sparkle) with a 3px `#3B1F2B` stroke, same treatment as
  the corner sticker. Fixed both; removed the now-unused `color: var(--cp-raspberry)` rule
  on `.cp-other-card__icon svg` since both icons now set their own fill/stroke explicitly.
- **Still differs from the design file, not fixed (flagging, not changing without
  confirmation)**: the "Sponsors and partners" icon's circular badge background is `#FFD1DA`
  in the design file; this build uses the page's `--cp-blush` (`#FFE3E8`) — a barely-visible
  but real difference. Left as-is rather than adding a third one-off badge-background
  variable for a single, very minor shade difference.

### Follow-up: button centering and shadow color

- **Label+icon now wrapped as one `.cp-btn-group` span** per button (14px gap for "Write
  the email", 10px for "Join the WhatsApp community") instead of being two separate flex
  children of the shared `.btn` — lets `.cp-card .btn { justify-content: center }` center the
  pair as a unit without touching the shared `Button` component or its default gap.
- **`.cp-card .btn` now sets `width: 100%`, `min-height: 54px`, and the design's plum
  shadow** (`0 4px 0 rgba(59,31,43,.35)`, recolored on hover/active too), scoped to just
  these two card buttons — doesn't touch the shared `.btn`'s default ink-colored shadow used
  everywhere else on the site.
- **Input/textarea borders already matched** the design's `rgba(59,31,43,.3)` from the
  original build — no change needed there.

### Follow-up: review feedback on PR #1

- **Renamed the page from "Contact and FAQ" to just "Contact"**, route from `/contact-faq`
  to `/contact` (folder renamed, `frontend/app/contact/page.tsx`). A reviewer pointed out the
  page is called Contact & FAQ but only covers Contact, with no FAQ content — the team lead's
  call was to drop "FAQ" from the name rather than add placeholder FAQ content. Updated the
  page table in `CLAUDE.md` and the route list in `README.md` to match.
- **Switched this page's fonts from `next/font/google` to a plain `<link>` tag**, matching
  how the root layout loads its own fonts — a reviewer flagged that using `next/font` here
  conflicted with `CLAUDE.md`'s stated rule ("fonts load via a plain `<link>`... deliberately
  not `next/font`"). The original reasoning was that the rule only meant the site's shared
  Nightly/Space Grotesk fonts, not every page's fonts — but the rule as written doesn't say
  that, so rather than relitigate it, switched to match it exactly. Same visual result
  (Bricolage Grotesque / DM Sans, same weights); `contact.css` now references the literal
  font-family names instead of `next/font`'s generated CSS variables, and the `--cp-font-*`
  variables are gone. The Events page copied this same pattern and needs the same fix.
- **Replaced the placeholder contact emails with the real ones**: `generalEmail` is now
  `eliunilag@gmail.com`, `sponsorshipEmail` is `sponsorship.eliunilag@gmail.com` (both in
  `frontend/config/siteConfig.ts`). These need to be copied over to the Events branch too,
  since it was built on top of this one.

## Events page (`feature/events-page`, branched from `feature/contact-page`)

- **Built on top of the unmerged Contact branch**, per the team lead's instruction, since
  Contact's PR (#1) wasn't merged yet and Events reuses its fonts/color pattern. The Events
  PR targets `feature/contact-page` as its base, not `main`, until Contact merges.
- **Reused Contact's exact color values** (plum `#3B1F2B`, muted `#6B4A57`, raspberry
  `#C8284B`, blush `#FFE3E8`/`#FFC9D4`, butter `#F2C14E`/`#FFE9A8`) as a new, separately-scoped
  set of page-level variables under `.events-page` (`frontend/styles/events.css`) — same
  values, not the same CSS variables, since each page scopes its own. Added one new color,
  lilac `#B9A6E8`, for the Hangout category (not previously needed by Contact). Same
  `next/font/google` pair (Bricolage Grotesque / DM Sans) as Contact, with Events' own
  `--ev-font-heading`/`--ev-font-body` variable names. Worth the team/designer now deciding
  whether this palette (used by two pages) should move into the shared `tokens.css`.
- **`node-ical` chosen for reading the calendar feed** — the most widely-used Node library for
  exactly this (a public `.ics` feed, which is what a published Google Calendar is), ships its
  own TypeScript types, and has built-in recurrence expansion (`expandRecurringEvent`) via a
  bundled dependency, so basic `RRULE` support came essentially for free.
- **Calendar-day matching done in Africa/Lagos, not server/browser-local time.** Every event's
  start/end is converted to a Lagos calendar date (`frontend/lib/events/calendar.ts`,
  `lagosDateKeyFromInstant`) before deciding which grid day(s) it belongs to — this matters
  because the server's own timezone has nothing to do with Lagos, and getting this wrong
  would put events on the wrong day for some fraction of users/builds. All-day events use
  iCal's exclusive end-date convention (last included day = end minus one); multi-day timed
  events are treated as inclusive of both their start and end day.
- **Recurring events are expanded within a fixed window** (90 days back, 365 days forward)
  using `node-ical`'s `expandRecurringEvent`; a single recurring event that fails to expand is
  skipped (logged in dev only) rather than crashing the whole feed. `EXDATE`/override edge
  cases aren't specially tested — wasn't asked for, and the team's calendar is expected to be
  mostly one-off events; flagging as a known simplification, not a guarantee.
- **Category comes from a `[Workshop]`/`[Talk]`/`[Hangout]` title prefix**, case-insensitive,
  defaulting to Workshop if missing or unrecognized, per the brief. The **Register link** is
  the first line in the description starting with `Register:` (case-insensitive); that line
  and the category prefix are both stripped from what's displayed. No component ever renders
  event text via `dangerouslySetInnerHTML` — everything goes through normal JSX text nodes, so
  React's default escaping is the sanitization; there is no raw-HTML rendering path to misuse.
- **Fallback sample data** (`frontend/api/mock/events.ts`) sits in the already-established
  mock-data location, not the `src/data/events.ts` path mentioned in the brief — this repo has
  no `src/`, and `frontend/api/mock/` is already the agreed spot for exactly this kind of
  thing. Dates are generated relative to "now" at module load (not hardcoded) so the fallback
  stays meaningfully upcoming no matter when it's viewed. This is a separate, parallel system
  from the Phase 2/3 mock-API plan described elsewhere in this file — it reads a real external
  calendar, not a not-yet-built internal API — see `docs/api-contract.md`'s updated
  `EventItem` section.
- **`getEvents()` never throws** — missing `EVENTS_ICS_URL`, a failed fetch, a non-OK
  response, or a parse error all fall back to sample data; a console warning is logged in
  development only (`NODE_ENV !== "production"`), and a small on-page notice shows under the
  same condition. Revalidated every 5 minutes via `fetch(..., { next: { revalidate: 300 } })`
  plus a page-level `export const revalidate = 300` as a safety net.
- **"Save the date" builds a real Google Calendar "add event" deep link** (`calendar.google
  .com/calendar/render?action=TEMPLATE&...`) client-side from the event's own data — no
  library, no API key, just a documented public URL format.
- **New shared icons** (`SparkleIcon`, `ChevronLeftIcon`/`RightIcon`, `ClockIcon`,
  `LocationIcon`, `CalendarIcon`) added to `icons.tsx`, following the same pattern as
  `HeartIcon`/`CogDotIcon` from the Contact page. `SparkleIcon` duplicates what's still
  inlined directly in `ContactOtherWays.tsx` — left that file untouched since it's outside
  this page's scope, but it's a reasonable small cleanup for later.
- **"See the gallery" needed a dark/plum button Contact's shared `Button` doesn't have**
  (only `"pink"`/`"paper"` variants exist). Rather than add a third variant to the shared
  component, used `variant="pink"` and a page-scoped override (`.ev-gallery .btn--pink { 
  background: var(--ev-plum); }`) — gets the exact look with zero changes to `Button.tsx`.
- **Verified**: typecheck/lint/build all clean; visually checked at 1360px and 390px (also
  320px, no overflow); tested the real-feed code path end to end with a temporary local
  `.ics` fixture (never committed) covering a category prefix + Register line, a plain talk,
  an all-day event, and a multi-day event with no prefix (correctly defaulted to Workshop) —
  all parsed, timezone-converted, and day-matched correctly, then the fixture was deleted.
  Confirmed the hover peek tooltip also appears on real keyboard Tab focus, not just mouse
  hover.

### Flagged — not fillable here, needs the team

- The real public calendar feed URL (`EVENTS_ICS_URL`) — nothing is read from a real ELi
  calendar yet; everything shown in dev is the local fallback.
- The real calendar "subscribe" link (`siteConfig.events.subscribeUrl`) — currently an
  obvious placeholder.
- The exact `Register:` link format/host the team will actually use in event descriptions.
- Real venues — sample data uses `"[venue]"` as a placeholder location, matching the design.

### Follow-up: brought over Contact's PR #1 fixes

- **Merged in `feature/contact-page`'s fixes** (page renamed to just Contact, its `/contact`
  route, real contact emails) — see "Follow-up: review feedback on PR #1" above.
- **Switched this page's fonts to a plain `<link>` tag too**, same as Contact — it used the
  same `next/font/google` pattern, which had the same conflict with `CLAUDE.md`'s stated
  rule. `events.css` now uses the literal font-family names; the `--ev-font-*` variables
  are gone.

## Admin dashboard (`feature/admin-dashboard`)

- **Backend approved.** The team lead approved admin tools and a real backend (2026-12-15):
  NestJS 12 + Drizzle + Neon Postgres in `backend/`, on Render; Cloudinary for photos. Admin-only
  logins (no sign-up), and the author can publish their own draft. Root/folder `CLAUDE.md`s and
  `docs/api-contract.md` were updated to match; member features stay draft.
- **Google Calendar is the only home for published events.** Publishing writes to the calendar
  through a service account; drafts live in the database until then. No copy means no sync to
  drift: an edit in Google Calendar *is* the edit the dashboard shows. The Events page keeps
  reading the calendar's iCal feed unchanged. Repeating events are listed but edited in Google.
- **Dashboard calls `/api/*`, proxied by `next.config.ts` rewrites** (not a Route Handler) to
  the API. Same-origin keeps the httpOnly login cookie first-party, so Safari's third-party
  cookie blocking can't break login, and no token is ever readable by page scripts.
- **Drizzle, not Prisma**: plain TypeScript schema + committed SQL migrations, no generated
  client or engine binaries; migrations run on every API start so Render's free plan needs no
  separate deploy step. `tsx` hung on Windows for the scripts, so they run from the build.
- **One generic `AdminContentManager`** renders every section from `lib/admin/resources.ts`
  (fields, validation, list summary) instead of four near-identical screens.
- **Gallery components now take `items` as a prop** (Tiara's page): published photos replace
  the placeholder tiles once at least one exists; if the API is down the page falls back to the
  visibly-placeholder tiles rather than erroring. `GalleryItem.id` widened to `number | string`.
- **Mock mode is opt-in** (`NEXT_PUBLIC_USE_MOCKS=true`, local only) so labelled samples can
  never reach production by a missing variable. `NEXT_PUBLIC_API_BASE_URL` (never used) was
  replaced by server-only `API_BASE_URL`.
- **Dashboard design** follows the site theme (tokens, sticker-card borders/shadows, pill
  buttons) without a designer mock-up — flag for the UI/UX designer to review.

## About page team photos and page photos (`feature/about-team-photos`)

- **Team tags moved into the dashboard** (/admin/team), requested 2026-12-17: tags (executive
  roles and teams) and the people on them, each with an optional photo, any number per tag.
  Migration `0002_seed_team.sql` pre-fills today's names; `lib/team.ts` keeps the same list as
  the page's fallback if the API is down, so the section is never empty.
- **No drafts for Team or Page photos.** They're small edits to existing content, not posts;
  a draft step would only add clicks. Changes go live (about a minute, the page cache).
- **Tags with photos are flip cards** (feedback: photos looked tiny): big overlapping printed
  snapshots on the front, names on the back. The whole card is one button (tap, click or
  keyboard; no hover-flip, so touch and mouse behave the same), and only the face showing is
  exposed to screen readers. Photo width shrinks with the count (`--n`) so they always stay on
  one row; tags with no photos stay plain name tags.
- **Page photos is a fixed list of spots** defined in `backend/src/page-photos/page-photos.ts`
  (the About page's three key moments). Each spot keeps its `PhotoPlaceholder` until a photo
  is saved. Gallery placeholders already switch to uploaded photos via Gallery, so no change.
- **Two managers outside `AdminContentManager`** (`AdminTeamManager`, `AdminPagePhotos`):
  nested tags/people and fixed spots don't fit its flat draft/live list. They reuse `AdminField`
  and `validateForm`. Uploads take a `folder` so team and page photos are kept apart in
  Cloudinary; a replaced or removed photo is deleted there.

## Home links and footer (`feature/nav-footer-links`)

- **"Latest updates" is now "Announcements"** everywhere it's shown (home links, footer, mobile
  menu, the page's heading and tab title), matching the dashboard's Announcements section. The
  route stays `/updates` so existing links keep working.
- **Home "More about ELi" links:** "Meet the team" goes to `/about#team` (the team now lives on
  About), and "Browse resources" became "Announcements"; the old "Latest updates" link was the
  same page, so it was dropped rather than shown twice.
- **Footer social links say what's posted on each app** (icon, name, one line), under a "Come
  say hi online" heading with a gently bobbing arrow. The arrow is a CSS animation, so the
  global reduced-motion rule stops it. One column at 420px and below, two up to 860px.
- **Footer and mobile menu list built pages only.** "Our community" now opens `/about#team`
  (the team lives on About). Resources and Sponsors are hidden until those pages are built;
  their placeholder routes still exist. Resources needs the team lead's go-ahead first, since a
  learning library is out of scope.
- **Footer socials are a compact icon row** (feedback: the described list was too much on
  phones). Same on every size, per the mobile parity rule, so nothing is hidden on phones; each
  icon's accessible name still says what's posted there, and "Say hi →" keeps the nudging arrow.
- **About header is a photo spot** (`about-hero`, under Page photos) for the ELi team in merch,
  replacing the sticker board; it shows a PhotoPlaceholder until a photo is saved. Two of the
  board's stickers stay, peeking over the frame's corners, to keep the page's sticker style.

## Our community page (`feature/team-page`)

- **The team tags moved from About to their own page, `/team` ("Our community")**, requested
  2026-12-17. `AboutTeamSection` became `OurCommunitySection` (h1 now it leads a page). The
  tag styles stay in `about.css`, so the page reuses the `.about-page` wrapper instead of
  duplicating them. Footer, mobile menu, "Meet the team" and the dashboard link point to `/team`.
- **"Find your next step" has a fourth box, Our community** (orange accent): four across on
  desktop, two up to 1020px, one from 860px, so no box gets too narrow.
- **"Join the ELi team" on the Our community page is a closed-call notice** (`VolunteerCallSection`):
  the ELi 4.0 volunteers call has closed, so it shows a "Closed" stamp and points to the community
  join section below instead of a form. Static text for now; when the next call opens, change the
  copy and point the button at the application form.
- **Team tag photos are a tap-to-switch deck** (`PhotoDeck`), replacing the overlapping
  snapshots (feedback: the front photo hid the one behind, and they looked small on desktop). One
  big rounded photo sits in front with the others peeking out; tapping it brings the next person
  forward and the caption names them. The tag now turns over with its own "See names"/"See
  photos" button instead of the whole card being one button, since a button can't hold another.
  Team tags on `/team` use wider columns (min 270px) so their photos stay big too.
- **Team photos are cropped to a fixed 4:5 frame, and the face turned away is hidden mid-flip**
  (`feature/team-photo-fix`, after "some photos are blocking the names" on the live site). Live
  photos are often taller than 4:5 (e.g. 1600×2400); with the photos in a grid cell, Chrome
  stretched the frame but Safari let them spill over the name below. They're now absolutely
  positioned in the frame. Safari also shows tilted children through `backface-visibility`, so
  the hidden face gets `visibility: hidden` halfway through the flip.
