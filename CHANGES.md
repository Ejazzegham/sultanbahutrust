# Update: sidebar ad checker, annual reports totals removed

## Sidebar ads (home page)
Admin > Sidebar ads: every ad card now says **Showing on the home page**, or **Not showing: <reason>**:
the sidebar is off in Site settings, the ad is not Published, its project is not Published or was not found,
its Show from date is in the future, or its Show until date has passed. A red note appears if the sidebar is switched off.
The home page and this list use the same rule (`src/lib/ads.ts`), so the message always matches the website.
The home page refreshes about a minute after you save.

## Annual reports page
The "N available" totals on the Browse by type tiles are removed. The tiles show their short description instead.

Files: `src/lib/ads.ts` (new), `src/services/admin.ts`, `src/services/home.ts`, `src/app/admin/content/[type]/page.tsx`,
`src/app/(website)/annual-reports/page.tsx`.

---

# Update: each project has its own page banner (hero)

Admin > Projects > (open a project) > **Project page banner (hero)**:
- Small line above the heading (blank shows the category)
- Heading (blank uses the project name)
- Lines under the heading (blank uses the short description plus the branch line). Separate lines with Enter and they show as separate lines.
- Image on the right: upload or pick a link. A PNG or WebP with a transparent background looks best, about 1200 x 900.
  Blank uses the standard Projects picture.

Each project is independent. The /projects list page banner is unchanged. Text is saved as `pageHero` on the project.

Files: `src/lib/admin/schema.ts`, `src/components/admin/editor.tsx`, `src/components/admin/upload.tsx`, `src/types/content.ts`,
`src/services/firestore.ts`, `src/components/common/page-hero.tsx`, `src/app/(website)/projects/[slug]/page.tsx`.
The admin form now groups neighbouring dotted fields together (the Settings page looks the same as before).

---

# Update: branch photos for every branch

## Admin > Projects > Branches and locations (new editor)
The single text box is now one card per branch with its own photo.
- **Choose photo** opens your Media library as a picture grid. Click a photo to attach it, or upload a new one on the spot.
- **Match photos by file name** attaches library photos to branches whose names appear in the file name.
- **Fill in upload order** gives the remaining empty branches the unused photos, oldest upload first. Check each one afterwards.
- Add, remove and re-order branches. Phone, hours, map position and details are under "optional".
- Saves in the same format as before, so existing branches load and nothing in the database changes shape.

## Project page
A new **All branches** view shows a photo card for every branch (name, city, address, phone, View details, Directions).
**Map & details** is the previous branch finder. To open the finder first instead, pass `defaultView="finder"` to `<BranchFinder />`
in `src/app/(website)/projects/[slug]/page.tsx`.

Files: `src/components/admin/branches-field.tsx` (new), `src/components/admin/editor.tsx`, `src/services/admin.ts`,
`src/app/admin/content/[type]/[id]/page.tsx`, `src/components/projects/branch-finder.tsx`.

---

# What changed in this update

## 1. Branch Finder on every project page (Layout B)
Open a project and the page now starts with a branch list on the left and a map on the right.
Picking a branch from the list or the map shows a large building photo, address, phone, hours and a "Get directions" button.
A Photo / Map switch in the detail card opens a live Google map of the branch.

- Component: `src/components/projects/branch-finder.tsx`
- Used by: `src/app/(website)/projects/[slug]/page.tsx` (only shown when a project has branches)
- New type: `Branch` in `src/types/content.ts`, stored as `branches` on each project.

### Adding real branches (Admin > Projects > Branches and locations)
One branch per line:

    Name | Address | City | Phone | Hours | Photo link | Latitude, Longitude | Details

Only Name, Address and City are required. Example:

    Main Campus | Jhang Road | Faisalabad | 041 0000000 | Mon to Sat, 7:30 am to 2:30 pm | | 31.4504, 73.1350 | Montessori to Matric

- Upload the building photo in Admin > Media first, then paste its link in the Photo link part.
- With latitude and longitude on two or more branches, the overview map shows numbered pins.
- Without a photo, a neutral building illustration is shown.

### Sample data
`src/config/sample-content.ts` now holds the six projects (United School System, United College, Al Hira Education,
Masjid e Hussain, Markaz e Hussain, Technical Institutes) with PLACEHOLDER branches, addresses, phone numbers and
coordinates. They only appear while Firestore is not connected. Replace them from the admin dashboard.

## 2. Hero headings and lines for every inner page
All hero text lives in one file: `src/config/page-heroes.ts`. Edit the words there.
Updated: Projects, project pages, Causes, cause pages, Donate, Volunteer, News, news articles, Contact,
Reports and Transparency, appeal pages, Privacy Policy and Terms. Home and About are untouched.
The hero description no longer cuts off after two lines.

## 3. Reports module repaired
The uploaded zip referenced `AnnualReport`, `ReportCategory`, `reportCategories` and `listReports`, which did not exist,
so the build failed. They are now added (`types/content.ts`, `config/categories.ts`, `services/content.ts`).

Checked: `tsc --noEmit`, eslint on changed files, `npm test` and `next build` all pass.
