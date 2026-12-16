import { allowedImage } from "../media/rules.ts";
import { librarySections } from "../../config/library.ts";
export type Kind = "text" | "textarea" | "lines" | "number" | "select" | "check" | "date" | "milestones" | "updates" | "branches" | "blocks" | "url" | "image" | "pdf" | "gallery" | "couplets";
/** `size` is the exact picture size to upload, "width × height px". It is shown beside the upload button. */
export interface FieldDef { name: string; label: string; kind: Kind; required?: boolean; options?: string[]; optionLabels?: Record<string, string>; /** select only: adds an "Other" choice that lets the admin type a new value */ allowOther?: boolean; hint?: string; size?: string }

const f = (name: string, label: string, kind: Kind = "text", extra: Partial<FieldDef> = {}): FieldDef => ({ name, label, kind, ...extra });
const categories = ["education", "healthcare", "food", "water", "emergency", "community"];
const categoryLabels: Record<string, string> = { education: "Education & Empowerment", healthcare: "Healthcare Support", food: "Food & Nutrition", water: "Clean Water", emergency: "Emergency Relief", community: "Community Development" };
const cover = (size: string, hint?: string) => f("imageUrl", "Cover image", "image", { size, hint });
const alt = f("imageAlt", "Image description");
const gallery = f("gallery", "Gallery", "gallery", { size: "1200 × 900 px" });
const title = f("title", "Title", "text", { required: true });
const publish = f("published", "Published (visible on the website)", "check");

export const types: Record<string, { label: string; collection: string; docId?: string; fields: FieldDef[] }> = {
  projects: {
    label: "Projects", collection: "projects",
    fields: [title, cover("1200 × 900 px"), alt,
      f("pageHero.eyebrow", "Small line above the heading", "text", { hint: "Blank shows the project category." }),
      f("pageHero.title", "Heading", "text", { hint: "Blank uses the project name." }),
      f("pageHero.description", "Lines under the heading", "textarea", { hint: "Two or three short lines. Blank uses the short description." }),
      f("pageHero.imageUrl", "Image on the right", "image", { size: "1200 × 900 px", hint: "A PNG or WebP with a transparent background looks best. Blank uses the standard Projects picture." }),
      gallery, f("location", "Location"), f("description", "Short description", "textarea"),
      f("category", "Cause", "select", { options: categories, allowOther: true, optionLabels: categoryLabels, hint: "Pick a cause, or choose Other and type a new one if it is not in the list." }),
      f("status", "Status", "select", { options: ["upcoming", "in-progress", "completed", "on-hold"] }),
      f("target", "Funding target", "number"), f("longDescription", "Full description", "lines", { hint: "One paragraph per line" }),
      f("objectives", "Objectives", "lines", { hint: "One per line" }), f("beneficiaries", "Beneficiaries", "textarea"),
      f("startDate", "Start date", "date"), f("endDate", "End date", "date"),
      f("milestones", "Milestones", "milestones", { hint: "One per line: title | YYYY-MM-DD | done" }),
      f("updates", "Project updates", "updates", { hint: "One per line: YYYY-MM-DD | title | text" }),
      f("branches", "Branches and locations", "branches", { hint: "One branch per line: Name | Address | City | Phone | Hours | Photo link | Latitude, Longitude | Details. Only Name, Address and City are required. Leave a part empty to skip it, for example: Main Campus | Jhang Road | Faisalabad | 041 000000 | | | 31.4504, 73.1350" }),
      f("featured", "Featured", "check"), publish],
  },
  causes: {
    label: "Causes", collection: "causes",
    fields: [title, cover("1200 × 900 px", "Shown 4:3 on the causes page and cropped to portrait on the home page, so keep the main subject in the centre."), alt, gallery, f("summary", "Summary", "textarea"), f("category", "Category", "select", { options: categories }),
      f("status", "Status", "select", { options: ["active", "completed"] }), f("goal", "Funding goal", "number"),
      f("description", "Description", "lines", { hint: "One paragraph per line" }), f("objectives", "Objectives", "lines", { hint: "One per line" }),
      f("beneficiaries", "Beneficiaries", "textarea"), f("featured", "Featured", "check"), publish],
  },
  ads: {
    label: "Sidebar ads", collection: "sidebarAds",
    fields: [f("projectSlug", "Project", "select", { required: true }), f("imageUrl", "Ad image (blank uses the project image)", "image", { size: "445 × 1049 px", hint: "Portrait sidebar banner. The whole picture is always shown, so keep text away from the edges." }), f("title", "Ad title", "text", { hint: "Blank uses the project title" }),
      f("description", "Ad description", "textarea", { hint: "Blank uses the project description" }), f("order", "Display order", "number"),
      f("startAt", "Show from", "date"), f("endAt", "Show until", "date"), publish],
  },
  libraryAds: {
    label: "Library ads", collection: "libraryAds",
    fields: [title,
      f("imageUrl", "Banner image", "image", { required: true, size: "400 × 660 px", hint: "Portrait banner. It is shown 400 px wide and 660 px tall on project pages, and in the slider on the home page. The whole picture is always visible." }),
      f("imageAlt", "Image description"),
      f("category", "What is it?", "select", { options: librarySections.map((s) => s.key), optionLabels: Object.fromEntries(librarySections.map((s) => [s.key, s.label])), hint: "Books, Mobile Apps, Desktop Software, Useful Links and so on. Shown as a small label on the banner." }),
      f("description", "Short line", "textarea", { hint: "One or two short sentences about the item." }),
      f("linkUrl", "Link", "url", { required: true, hint: "Where the banner opens: a download page, app store, book or website link starting with https://" }),
      f("buttonText", "Button text (optional)", "text", { hint: "Blank uses Read, Open, Download or Visit to match the section." }),
      f("plainBanner", "The picture has its own text: show the picture only (no title or button on top)", "check"),
      f("order", "Display order", "number", { hint: "Smaller numbers come first." }),
      f("startAt", "Show from", "date"), f("endAt", "Show until", "date"), publish],
  },
  appeals: {
    label: "Appeals", collection: "appeals",
    fields: [title, cover("1600 × 900 px", "Shown 16:9 on the appeal page. When “Show in the homepage sidebar” is on, the same picture is used as a sidebar banner (445 × 1049 px), shown whole on a soft blurred background."), alt, f("summary", "Short line", "textarea"),
      f("body", "Page content", "blocks", { hint: "One paragraph per line. Start a heading with ##" }),
      f("options", "Donation items", "lines", { hint: "One per line" }), f("phone", "Donation hotline"),
      f("showInSidebar", "Show in the homepage sidebar", "check"), f("order", "Display order", "number"), publish],
  },
  news: {
    label: "News and articles", collection: "news",
    fields: [title, cover("1600 × 1000 px"), alt, f("excerpt", "Summary", "textarea"), f("category", "Category", "select", { options: ["news", "announcement", "story", "article"] }),
      f("author", "Author"), f("publishedAt", "Publish date", "date", { hint: "A future date schedules it. Blank means today." }),
      f("body", "Content", "blocks", { hint: "One paragraph per line. Start a heading with ## and a quote with >" }), f("featured", "Featured", "check"), publish],
  },
  reports: {
    label: "Financial & annual reports (admin only)", collection: "annualReports",
    fields: [title, f("year", "Reporting year", "number", { required: true }),
      f("category", "Category", "select", { options: ["annual", "financial", "impact", "project", "transparency"] }),
      f("description", "Description", "textarea"), f("pdfUrl", "PDF file", "pdf", { required: true }), f("coverUrl", "Cover image", "image", { size: "1600 × 1000 px" }), publish],
  },
  library: {
    label: "Library", collection: "library",
    fields: [title, f("category", "Section", "select", { options: librarySections.map((s) => s.key), optionLabels: Object.fromEntries(librarySections.map((s) => [s.key, s.label])) }),
      f("coverUrl", "Cover or app icon", "image", { size: "600 × 800 px", hint: "Books: 600 × 800 portrait. Apps and software: a square icon." }),
      f("author", "Author / translator / developer"),
      f("authorUrl", "Author website link (optional)", "url", { hint: "When set, the author name opens this link in a new tab. \"Bahu Technology\" links to its website automatically." }), f("language", "Language"), f("description", "Short description", "textarea"),
      f("pdfUrl", "PDF file", "pdf", { hint: "Upload up to 20 MB, or paste a https:// link for bigger files." }),
      f("linkUrl", "Read, download or website link", "url"), f("playUrl", "Google Play link", "url"), f("appStoreUrl", "App Store link", "url"),
      f("order", "Display order", "number", { hint: "Smaller numbers come first." }), publish],
  },
  shajra: {
    label: "Shajra Mubarakah", collection: "siteSettings", docId: "shajra",
    fields: [f("title", "Heading", "text", { required: true, hint: "Shown inside the golden arch at the top of the page." }),
      f("couplets", "Couplets", "couplets", { required: true, hint: "One couplet per line: first line | second line. The second line is shown in gold. The durood phrase (صلی اللہ علیہ وآلہ وسلم) is made smaller automatically, so just type it." }),
      f("pdfUrl", "Downloadable PDF", "pdf", { hint: "After changing the words, open the page, press Save as PDF, then upload that file here so the Download PDF button gives visitors the new version. With nothing uploaded the button offers the original PDF only while the words are unchanged; otherwise it offers Save as PDF." }),
      f("coverUrl", "Cover in the Library", "image", { size: "600 × 800 px", hint: "Optional. Blank shows a golden cover with the heading." }),
      publish],
  },
  testimonials: {
    label: "Testimonials", collection: "testimonials",
    fields: [f("name", "Name", "text", { required: true }), f("role", "Role"), f("imageUrl", "Photograph", "image", { size: "400 × 400 px", hint: "Square. Shown as a small round photo." }), f("quote", "Quote", "textarea", { required: true }),
      f("published", "Approved and visible on the website", "check")],
  },
  privacy: { label: "Privacy policy", collection: "siteSettings", docId: "privacy", fields: [f("body", "Text", "blocks", { hint: "Start each section title with ##" })] },
  terms: { label: "Terms and conditions", collection: "siteSettings", docId: "terms", fields: [f("body", "Text", "blocks", { hint: "Start each section title with ##" })] },
  settings: {
    label: "Site settings", collection: "siteSettings", docId: "public",
    fields: [f("sidebarEnabled", "Show the project sidebar", "check"),
      f("stats.people", "People helped", "number"), f("stats.beneficiaries", "Annual beneficiaries", "number"),
      f("stats.projects", "Projects completed", "number"), f("stats.communities", "Communities reached", "number"),
      f("hero.imageUrl", "Hero image", "image", { size: "1200 × 1600 px", hint: "Portrait (3:4), shown inside an arch on the home page." }), f("hero.heading", "Hero heading"), f("hero.description", "Hero description", "textarea"),
      f("founder.photoUrl", "Founder photograph", "image", { size: "1000 × 1250 px", hint: "Portrait (4:5). Keep the face in the upper half." }), f("founder.bio", "Founder biography", "textarea"),
      f("video.url", "YouTube video link", "url", { hint: "Shown on the home page under the volunteer ads. Paste a video link, e.g. https://youtu.be/…" }), f("video.title", "Video title"),
      f("mission.heading", "Mission heading"), f("mission.text", "Mission text", "textarea"),
      f("contact.email", "Contact email"), f("contact.phone", "Contact phone"), f("contact.address", "Address", "textarea"),
      ...["facebook", "x", "youtube", "linkedin", "instagram"].map((n) => f(`social.${n}`, `${n} link`, "url"))],
  },
};

/** Stored document → the string shown in the form. */
export function toInput(field: FieldDef, data: Record<string, any>): string {
  const v = field.name.split(".").reduce<any>((o, k) => o?.[k], data);
  if (v === undefined || v === null) return "";
  if (field.kind === "check") return v ? "on" : "";
  if (field.kind === "date") return (v.toDate ? v.toDate().toISOString() : String(v)).slice(0, 10);
  if (field.kind === "lines") return (v as string[]).join("\n");
  if (field.kind === "milestones") return (v as any[]).map((m) => [m.title, m.date ?? "", m.done ? "done" : ""].join(" | ")).join("\n");
  if (field.kind === "branches") return (v as any[]).map((b) => [b.name, b.address, b.city, b.phone ?? "", b.hours ?? "", b.imageUrl ?? "", b.lat != null && b.lng != null ? `${b.lat}, ${b.lng}` : "", b.details ?? ""].join(" | ").replace(/( \| )+$/, "")).join("\n");
  if (field.kind === "updates") return (v as any[]).map((u) => [u.date, u.title, u.body].join(" | ")).join("\n");
  if (field.kind === "blocks") return (v as any[]).map((b) => (b.type === "heading" ? "## " : b.type === "quote" ? "> " : "") + b.text).join("\n");
  if (field.kind === "couplets") return (v as any[]).map((c) => [c.a, c.b].join(" | ")).join("\n");
  if (field.kind === "gallery") return (v as any[]).map((g) => `${g.url} | ${g.alt}`).join("\n");
  return String(v);
}

/** Submitted string → stored value. Throws a readable message when invalid. */
export function fromInput(field: FieldDef, raw: string): unknown {
  const s = raw.trim().replace(/\r/g, "");
  const bad = (why: string): never => { throw new Error(`${field.label}: ${why}`); };
  if (field.required && !s) bad("is required");
  if (s.length > (field.kind === "branches" ? 30000 : 10000)) bad("is too long");
  const rows = s.split("\n").map((r) => r.trim()).filter(Boolean);
  switch (field.kind) {
    case "check": return s === "on";
    case "number": {
      const n = Number(s || 0);
      return Number.isInteger(n) && n >= 0 && n <= 1_000_000_000 ? n : bad("enter a whole number, 0 or more");
    }
    case "date": {
      if (s && (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(s)))) bad("use YYYY-MM-DD");
      return s;
    }
    case "select": {
      if (field.allowOther) {
        if (!s) return field.options?.[0] ?? "";
        if (s.length > 40) bad("the new name is too long (40 letters at most)");
        if (/[<>]/.test(s)) bad("the new name cannot contain < or >");
        const known = field.options?.find((o) => o === s || field.optionLabels?.[o]?.toLowerCase() === s.toLowerCase());
        return known ?? s.replace(/\s+/g, " ");
      }
      return !field.options || field.options.includes(s) ? s : bad("choose an option");
    }
    case "lines": return rows;
    case "image": return !s || allowedImage(s) ? s : bad("upload an image, or use a link from your media library");
    case "gallery": return rows.map((r) => {
      const [url = "", ...alt] = r.split("|").map((x) => x.trim());
      return allowedImage(url) ? { url, alt: alt.join(" ") || "Photo" } : bad("each line needs an uploaded image link");
    });
    case "pdf":
      if (field.required && !s) bad("is required");
      return !s || /^https:\/\/\S+$/.test(s) ? s : bad("upload a PDF or enter a https:// link");
    case "url": return !s || /^https:\/\/\S+$/.test(s) ? s : bad("enter a link starting with https://");
    case "blocks": return rows.map((r) =>
      r.startsWith("## ") ? { type: "heading", text: r.slice(3) } : r.startsWith("> ") ? { type: "quote", text: r.slice(2) } : { type: "paragraph", text: r });
    case "couplets": return rows.slice(0, 200).map((r) => {
      const [a = "", ...b] = r.split("|").map((x) => x.trim());
      const second = b.join(" ").trim();
      if (!a || !second) bad("each line needs two parts: first line | second line");
      if (/[<>]/.test(r)) bad("cannot contain < or >");
      return { a, b: second };
    });
    case "milestones": return rows.map((r) => {
      const [title = "", date = "", done = ""] = r.split("|").map((x) => x.trim());
      return { title, date, done: done.toLowerCase() === "done" };
    });
    case "branches": return rows.slice(0, 60).map((r) => {
      const [name = "", address = "", city = "", phone = "", hours = "", img = "", coords = "", ...details] = r.split("|").map((x) => x.trim());
      if (!name || !address || !city) bad("each line needs a name, an address and a city");
      if (img && !allowedImage(img)) bad("a branch photo must be an uploaded image link");
      const out: Record<string, unknown> = { name, address, city };
      if (phone) out.phone = phone;
      if (hours) out.hours = hours;
      if (img) out.imageUrl = img;
      if (details.length) out.details = details.join(" | ");
      if (coords) {
        const parts = coords.split(",").map((x) => Number(x.trim()));
        const lat = parts[0] ?? NaN, lng = parts[1] ?? NaN;
        if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) bad("coordinates must look like 31.4504, 73.1350");
        out.lat = lat; out.lng = lng;
      }
      return out;
    });
    case "updates": return rows.map((r, i) => {
      const [date = "", title = "", ...body] = r.split("|").map((x) => x.trim());
      if (!date || !title) bad("each line needs a date and title");
      return { id: `u${i}`, date, title, body: body.join(" | ") };
    });
    default: return s;
  }
}
