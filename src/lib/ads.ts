/**
 * One rule for "is this sidebar ad shown on the home page?".
 * The home page and the admin Sidebar ads list both use it, so what the admin says always matches the website.
 */
export type AdIssue = "sidebar-off" | "not-published" | "project-missing" | "project-hidden" | "not-started" | "expired";

export interface AdCheck {
  published: boolean;
  /** Milliseconds. Blank or invalid means no limit. */
  startAt?: number;
  endAt?: number;
  /** The project the ad points to: live on the site, saved but not published, or not found. */
  project: "published" | "unpublished" | "missing";
  sidebarEnabled: boolean;
  now: number;
}

const set = (n?: number): n is number => typeof n === "number" && Number.isFinite(n);

/** Returns why the ad is hidden, or null when it is showing. */
export function adIssue(c: AdCheck): AdIssue | null {
  if (!c.sidebarEnabled) return "sidebar-off";
  if (!c.published) return "not-published";
  if (c.project === "missing") return "project-missing";
  if (c.project === "unpublished") return "project-hidden";
  if (set(c.startAt) && c.startAt > c.now) return "not-started";
  if (set(c.endAt) && c.endAt < c.now) return "expired";
  return null;
}

export const adIssueText: Record<AdIssue, string> = {
  "sidebar-off": "the sidebar is switched off in Site settings",
  "not-published": "it is not marked Published",
  "project-missing": "the project it points to was not found (deleted, or the address changed)",
  "project-hidden": "its project is not published yet",
  "not-started": "its Show from date is in the future",
  expired: "its Show until date has passed",
};

/**
 * Library promo ads use the same kind of rule, but they do not depend on a project or on the project sidebar switch.
 * The project pages, the home page slider and the admin Library ads list all use it.
 */
export type LibraryAdIssue = "not-published" | "no-image" | "no-link" | "not-started" | "expired";

export function libraryAdIssue(c: { published: boolean; hasImage: boolean; hasLink: boolean; startAt?: number; endAt?: number; now: number }): LibraryAdIssue | null {
  if (!c.published) return "not-published";
  if (!c.hasImage) return "no-image";
  if (!c.hasLink) return "no-link";
  if (set(c.startAt) && c.startAt > c.now) return "not-started";
  if (set(c.endAt) && c.endAt < c.now) return "expired";
  return null;
}

export const libraryAdIssueText: Record<LibraryAdIssue, string> = {
  "not-published": "it is not marked Published",
  "no-image": "it has no banner image",
  "no-link": "it has no link",
  "not-started": "its Show from date is in the future",
  expired: "its Show until date has passed",
};
