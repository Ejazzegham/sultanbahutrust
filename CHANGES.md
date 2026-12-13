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

