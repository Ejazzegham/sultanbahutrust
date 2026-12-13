# Sultan Bahu Trust — Website

Next.js (App Router) · TypeScript · Tailwind CSS v4 · Firebase · Cloudflare R2/Images
Powered by Bahu Technology.

## Status: Phase 5 code complete (not yet tested against a Firebase project)

| Phase | Scope | Status |
|---|---|---|
| 1 | Setup, design system, header, footer, responsive layouts, homepage shell | Done |
| 2 | Public pages (about, causes, projects, news, contact, volunteer, legal) | Done |
| 3 | Firebase Auth, Firestore, security rules | Code done, needs live test |
| 4 | Dynamic causes/projects/news/reports/volunteers | Code done, needs live test |
| 5 | Donations + payment architecture | Bank transfer done; online gateway pending |
| 6 | Admin dashboard | Code done, needs live test |
| 7 | Cloudflare media | Code done, needs live test |
| 8 | SEO, accessibility, tests | |
| 9 | Deployment docs | |

Every route exists. Pages not yet built (`/donate`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/dashboard`, `/admin`) show an honest "Planned for Phase X" card, so no link is dead.

## Run locally

```bash
npm install
cp .env.example .env.local   # all values optional in Phase 1
npm run dev                  # http://localhost:3000
npm run typecheck && npm run build
```

Requires Node.js 22+ (22.18+ for `npm run seed`).

## Phase 1 notes

- **Sample content:** the homepage uses `src/config/sample-data.ts`. Nothing there is real. Stats show "—" until real figures are entered. A thin banner says so; set `NEXT_PUBLIC_SHOW_SAMPLE_NOTICE=false` at launch.
- **Homepage layout:** header and hero are full width. Below the hero is a 78/22 grid (`lg` and up) with the "Current Projects" sidebar inside it, so it never touches the hero, header or footer. Below `lg` it becomes a swipeable carousel under the hero. With no active ads the sidebar disappears and content takes full width.
- **Images:** every content image goes through `components/common/media-image.tsx`; Phase 7 points it at Cloudflare. Until then a neutral placeholder shows.
- **Newsletter:** the form validates on client and server, but `/api/newsletter` returns 503 until Firestore is connected, so it never pretends to subscribe anyone.
- **Contact and social links:** the footer shows these only when set in `.env.local` (they move to admin Settings in Phase 6).
- **Fonts:** self-hosted via Fontsource (Plus Jakarta Sans throughout), so there are no Google requests.
- **Logo and favicons:** from your logo pack, in `public/logo` and `src/app` (icon, apple-icon, favicon).

## Phase 2 notes

**Pages built:** `/about`, `/causes` (+`/[slug]`), `/projects` (+`/[slug]`, grid/list), `/news` (+`/[slug]`, pagination), `/contact` (form, map, FAQ), `/volunteer` (form), `/privacy`, `/terms`.

- **Data layer:** every page reads through `src/services/content.ts`. It serves sample data from `src/config/sample-content.ts` today; Phase 4 replaces the function bodies with Firestore queries (same signatures), so pages do not change. Filtering, search and pagination logic already lives there.
- **Nothing invented:** founder biography, history, team, achievements and reports are labelled editable placeholders (or an empty state). Sample causes/projects/articles are marked by the site-wide sample banner. Image slots show a neutral placeholder.
- **Forms:** contact and volunteer validate on client and server (Zod, honeypot). Their APIs (`/api/contact`, `/api/volunteer`) return **503** until Firestore is connected, and the UI shows that error and an info notice, never a fake success. Set `NEXT_PUBLIC_FORMS_CONNECTED=true` when Phase 3/4 lands to drop the notice.
- **Filters:** plain GET forms, so they work without JavaScript and every result is a shareable URL. URL params are allow-listed before use.
- **Contact map:** set `NEXT_PUBLIC_MAP_EMBED_URL` to a `https://www.google.com/maps/embed...` URL; anything else is ignored. Moves to admin Settings in Phase 6.
- **Legal pages:** drafts in `src/config/legal.ts`, shown with a "pending legal review" banner. They need professional review before launch.
- **SEO so far:** per-page metadata, canonical URLs, Open Graph and Twitter cards (`src/lib/seo.ts`), Article JSON-LD. Sitemap/robots come in Phase 8.
- **Donate links:** buttons already pass `?cause=` / `?project=` for the Phase 5 donation page.

## Structure

```
src/app/(website)/   public pages + header/footer layout
src/app/(auth)/      login, register, reset, dashboard/admin placeholders
src/app/api/         route handlers
src/components/{ui,layout,home,common,causes,projects,news,forms,legal,about}
src/config/          site.ts, categories.ts, legal.ts, sample-data.ts, sample-content.ts
src/services/        content.ts (data access, Firestore in Phase 4)
src/lib/  src/types/
```

## Phase 3 setup (Firebase)

1. Create a Firebase project and add a Web app.
2. Authentication → enable **Email/Password**; add your domain under Authorized domains.
3. Create a Cloud Firestore database (production mode).
4. Copy the web config and a service-account key into `.env.local` (names in `.env.example`). Keep the private key quoted on one line with `\n`.
5. `npx firebase-tools login`, then `npx firebase-tools deploy --only firestore --project <id>`.
6. Register on the site, verify your email, then `npm run set-role -- you@example.com superadmin` and sign in again.
7. Optional: Authentication → Templates → set the action URL to `https://<domain>/reset-password`.
8. Set `NEXT_PUBLIC_FORMS_CONNECTED=true`.

**Data:** public content documents need `published: true` and `deleted: false`. Roles are Auth custom claims set only by server code. `rateLimits` holds form throttling counters (server only).

**Not included yet:** App Check, automated rules tests, confirmation emails.

## Phase 4 notes
- With Firebase Admin configured, pages read Firestore and refresh about every minute. Without it, sample content shows.
- `npm run seed` (Node 22.18+) adds sample causes, projects, articles and sidebar ads for testing. Delete them before launch.
- Home settings live in `siteSettings/public`: `sidebarEnabled`, `maxAds`, `stats`. Ads are `sidebarAds` documents: `projectSlug`, `order`, `published`, optional `startAt`/`endAt`.
- Volunteers: applicants see status on `/dashboard`; admins review at `/admin/volunteers`.
- Editing content in the admin dashboard comes in Phase 6; image and PDF uploads in Phase 7.

## Phase 5 notes
- Bank accounts are in `src/config/bank-accounts.ts`; set `NEXT_PUBLIC_CURRENCY` (default PKR). A donation stays **pending** until an admin confirms it at `/admin/donations` with the bank transaction reference.
- Confirming adds to the project or cause total; refunding subtracts. Each change is logged.
- Receipts: `/dashboard`. Emails need `RESEND_API_KEY` and `EMAIL_FROM`.
- Not included: online gateway, recurring donations (records carry a `frequency` field), exports and reports (Phase 6).

**After updating:** redeploy Firestore indexes (`npx firebase-tools deploy --only firestore`).

## Phase 7 setup (Cloudflare R2)
1. Create an R2 bucket, then an API token with Object Read & Write for that bucket only.
2. Give the bucket a public custom domain and set `R2_PUBLIC_URL` to it (set before `npm run build`).
3. Bucket CORS: allow your site's origin (and `http://localhost:3000`), method `PUT`, header `Content-Type`.
4. Fill the `CLOUDFLARE_*` values in `.env.local`.

Next.js resizes images and serves WebP/AVIF. The separate Cloudflare Images product is not used.
