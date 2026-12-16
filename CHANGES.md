# Update: Library ads (project page sidebar + home page slider)

- **Admin > Library ads (new):** add promo banners for anything in the Library: apps, desktop software, books, links. Fields: title, banner image (**400 x 660 px**), what it is (Library section), short line, link, optional button text, display order, Show from / Show until dates, Published. Tick "The picture has its own text" to show the picture only. These are separate from donation ads (Sidebar ads) and from projects. Each card in the list says if it is showing, or why not.
- **Project pages:** the right column is now 400 px wide. Under the donation box and share buttons, the free length of the column is filled with library banners, each 400 x 660 px, as many as fit. When there are more ads than fit, the next set jumps in every 10 seconds (same effect as the home page), pauses on hover, and has arrows. On phones and tablets the banners are a swipeable row. The donation box no longer follows the scroll on computers (it would sit on top of the ads).
- **Home page:** new section "Discover from the Library" between the main content and Kalam-e-Bahu: a 3D horizontal slider. Each time a new promo takes the centre it swings in, a gold ring spreads from it, a band of light sweeps across it, sparks burst out and a glow blooms behind it. Cards fan out from one stack when the section first scrolls into view. Auto-advances every 6 seconds; swipe, arrows, dots and keyboard also work. Banners added in the last 14 days get a "New" label.
- Nothing shows on either page until at least one Library ad is published.

Files: `src/lib/admin/schema.ts`, `src/lib/ads.ts`, `src/services/library-ads.ts` (new), `src/services/admin.ts`, `src/types/content.ts`, `src/components/library/library-ad-card.tsx` (new), `src/components/library/library-ads-rail.tsx` (new), `src/components/home/library-promo-slider.tsx` (new), `src/app/(website)/projects/[slug]/page.tsx`, `src/app/(website)/page.tsx`, `src/app/admin/layout.tsx`, `src/app/admin/content/actions.ts`, `src/app/admin/content/[type]/page.tsx`, `src/components/admin/shell.tsx`, `firestore.rules`.
**Deploy:** publish the updated `firestore.rules` (adds the `libraryAds` collection).

---

# Update: Library in the admin, shorter Urdu banners

- **Admin:** "Library" is now in the menu (it was left out), with an "Add to library" button on Overview. Sections show their real names.
- **Urdu page banners:** wider text column and closer line spacing, same font sizes. Article banners show two lines of the summary on computers and none on phones (it follows below the picture). The breadcrumb stays on one line. English pages keep their layout.

---

# Update: phone menu fix, new header, new Library page

- **Phone menu:** sizes itself to the visible screen, so Close, Donate, Login and "Powered by" stay in view. Pages can no longer be made wider than the phone.
- **Header:** solid emerald bar with a gold line (replaces the frosted pill and the scalloped edge under the header). Gold Donate button.
- **Library:** a colour for each section (set in `src/config/library.ts`), shelf of section volumes, new cards, empty sections grouped under "Being prepared".
- Fixed clipped letters in the "Library" banner title and the home headline.

---

# Update: exact picture sizes, full media library with Used / Unused, clean-up of unused files

## Exact size beside every upload
Every picture upload in the admin now shows the exact size to upload, for example **Upload size: 445 x 1049 px**, with the file types and limit.
After you choose a file, the admin tells you the size of your picture and whether it matches. A different size is still accepted.
Sidebar ads 445 x 1049 · project, cause and gallery pictures 1200 x 900 · appeals 1600 x 900 · news and report covers 1600 x 1000 ·
hero 1200 x 1600 · founder 1000 x 1250 · testimonial photo 400 x 400 · branch photos 1200 x 900.
The sizes live in `src/lib/admin/schema.ts` (`size:`) and the Media library page lists all of them under "Exact picture sizes to upload".

## Media library (Admin > Media)
- Shows **all** uploaded files (it used to stop at the newest 60), 24 per page, with tabs **All / Used / Unused** and counts.
- Every file has a **Used** or **Unused** label. Used files list where they are used (for example "Sidebar ads: United College").
  A file counts as used when an item that is still on the website points to it (published or not). Items you removed no longer count.
- A file that is **Used cannot be deleted** (checked again on the server). Remove it from the item first.
- **Delete file** on an unused file removes it from the library **and from Cloudflare storage**.
- **Delete all unused** removes every unused file from the library and Cloudflare storage in one go. Files uploaded in the last hour are kept,
  in case a form is still being filled in. Used files are never touched.
- A file that is already missing from Cloudflare no longer blocks deleting it from the library.

Files: `src/lib/admin/schema.ts`, `src/components/admin/upload.tsx`, `src/components/admin/editor.tsx`, `src/components/admin/branches-field.tsx`,
`src/components/admin/media-card.tsx` (new), `src/app/admin/media/page.tsx`, `src/lib/media/usage.ts` (new), `src/lib/media/usage-scan.ts` (new),
`src/lib/media/r2.ts`, `src/app/admin/content/[type]/page.tsx`, `tests/media-usage.test.mjs` (new), `package.json` (test script).

---

# Update: home page sidebar ads, 3 at a time

- The "Current Projects" ad rail on the home page shows **3 ads at a time**, and the 3 ads share the **whole height of the rail** between them
  (about 390 x 1050 px each on a 1920px-wide screen), so no empty area is left under them.
- Every **10 seconds** the next 3 ads **jump up from the bottom** of their places, one after another (top, middle, bottom), bounce and settle.
  After the last ads it starts again from the first. With 3 ads or fewer nothing moves.
- The arrows under the ads step to the previous / next 3. Hovering pauses the timer. "Reduce motion" gives a simple fade.
- The whole picture of each ad is always visible; a blurred copy of it fills any spare room, so tall places do not crop posters.
- With fewer than 3 ads the ads keep a normal shape and the donate card fills the rest, as before.
- Phones / tablets (the block under the hero) use the same 3-at-a-time, 10-second rotation.
- To change the speed: `INTERVAL` in `src/components/home/ad-panel.tsx`. To show a different number at once: `visible={3}` in
  `src/components/home/project-ads-sidebar.tsx`.

Files: `src/components/home/ad-panel.tsx`, `src/components/home/project-ads-sidebar.tsx`, `src/services/home.ts` (comment only).

---

# Update: volunteer ads under "Common questions", jump effect, bigger animated card

- **Volunteer page:** the Urdu + English ads now sit directly under "Common questions" (right column), both exactly the same size
  (the column is as tall as the tallest ad, so nothing moves when the ad changes). Side by side on tablets, stacked on phones and desktop.
- **Timing + effect:** a new ad appears every **10 seconds** (was 15) and jumps up from the bottom edge, bounces and settles.
  Still pauses on hover, has the pause button and dots, and uses a simple fade if the visitor has "reduce motion" on.
- **Home page:** the green animated card and the ads share one width, 460px max (`max-w-[28.75rem]` in `src/components/home/kalam-e-bahu.tsx`), centred in the column.
  The old "Become a volunteer" box under it is replaced by the same Urdu + English ads with the same jump effect.
  The Urdu / Both / English switch above also controls which ad versions show. The home ads are the volunteer and clean-water ads
  (`homeVolunteerAds` in `src/config/volunteer-ads.ts`); "Apply" links go to `/volunteer#apply`.
- To change the speed: `INTERVAL` in `src/components/volunteer/volunteer-ads.tsx`. To change wording: `src/config/volunteer-ads.ts`.

Files: `src/components/volunteer/volunteer-ads.tsx`, `src/config/volunteer-ads.ts`, `src/app/(website)/volunteer/page.tsx`,
`src/components/home/kalam-e-bahu.tsx`, `src/components/home/kalam-card.module.css`. Removed: `src/components/home/join-volunteer-card.tsx`.

---


## Footer, donation bar and gold update
- Footer: scalloped curve band removed; logo box now the same rounded pill as the header.
- Donation bar: 10 one-line sentences, each its own colour, jump in word by word and stay 3 s fully visible (new one every 4.5 s). `components/layout/donation-ticker.tsx`, styles under "Footer donation bar" in `globals.css`.
- Gold: flat gold fills, text and line icons use the navbar Donate-button gold gradient site-wide (`gold-text`, `gold-text-deep`, `GoldDefs` in the root layout). Thin borders/rings and see-through tints stay flat.
- Donate box: coin, rim, lid and sparkle turn dark on gold buttons so they stay visible.

## Clickable author names
- Library cards (and news articles): an author name is a link that opens in a new tab. "Bahu Technology" links to https://bahutechnology.vercel.app automatically.
- Admin → Library: new optional "Author website link" field gives any other author their own link.

## Projects page: Editorial Showcase + custom causes
- `/projects` restyled to the Editorial Showcase layout (hero with stats, featured card below the hero, cause chips, new project cards, closing Donate/Volunteer band).
- Featured projects: one is shown as a card; two or more rotate automatically every 5 seconds (pause on hover/focus, arrows and dots, no auto-rotation with reduced-motion).
- Admin > Projects: the "Cause" field has an extra "Other (write a new one)" option. A typed cause is saved as written and appears as its own filter chip on /projects.
- Uses the site's own fonts and the shared page hero (same size, Projects image).

## Shajra Mubarakah (Library > Books)
- New reading page `/library/shajra-mubarakah` in the original emerald and gold style (heartbeat watermark, mehrab heading, couplets). Works on phones and prints cleanly.
- It heads the Books shelf in the Library, with Read and PDF buttons.
- Admin > Website content > Shajra Mubarakah: edit the heading, couplets (`first line | second line`), upload the downloadable PDF, a Library cover, and publish or hide it.
- Download PDF: the uploaded PDF wins. With none uploaded, the built-in A4 PDF (`public/downloads/shajra-mubarakah.pdf`) is offered only while the words are unchanged; otherwise the button becomes Save as PDF (print dialog).
