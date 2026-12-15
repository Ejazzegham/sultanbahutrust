export type ProjectStatus = "upcoming" | "in-progress" | "completed" | "on-hold";

export interface SidebarAd {
  /** Set for appeals: links to the appeal page and hides funding figures. */
  href?: string;
  id: string;
  projectSlug: string;
  title: string;
  description: string;
  imageUrl?: string;
  imageAlt?: string;
  status: ProjectStatus;
  raised: number;
  target: number;
}

export interface CauseCard {
  slug: string;
  title: string;
  description: string;
  imageUrl?: string;
  category: string;
}

export interface ProjectCard {
  slug: string;
  title: string;
  location: string;
  description: string;
  imageUrl?: string;
  status: ProjectStatus;
  raised: number;
  target: number;
}

export interface Stat {
  key: string;
  label: string;
  value: number;
  suffix?: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  role: string;
  imageUrl?: string;
}

/* ───────── Phase 2 additions ───────── */

export type CauseCategory = "education" | "healthcare" | "food" | "water" | "emergency" | "community";

export interface GalleryImage {
  url: string;
  alt: string;
}

/** Admin-authored text is stored as blocks and rendered as React text (never raw HTML), so it cannot inject markup. */
export type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "quote"; text: string };

export interface Cause {
  slug: string;
  title: string;
  summary: string;
  category: CauseCategory;
  imageUrl?: string;
  imageAlt?: string;
  featured: boolean;
  status: "active" | "completed";
  goal: number;
  raised: number;
  description: string[];
  objectives: string[];
  beneficiaries: string;
  gallery: GalleryImage[];
}

export interface Milestone {
  title: string;
  date?: string;
  done: boolean;
}

export interface ProjectUpdate {
  id: string;
  title: string;
  date: string;
  body: string;
}

/** One physical location of a project (a school campus, a masjid, a centre). Shown in the project's Branch Finder. */
export interface Branch {
  name: string;
  address: string;
  city: string;
  phone?: string;
  hours?: string;
  /** One short line, e.g. "Montessori to Matric". */
  details?: string;
  /** Photo of the building. Without one, a neutral building illustration is shown. */
  imageUrl?: string;
  /** Used to place the pin on the overview map and to open the exact spot in Google Maps. */
  lat?: number;
  lng?: number;
}

/** Optional banner text and picture for one project's page. Anything left blank falls back to the standard banner. */
export interface PageHeroOverride {
  eyebrow?: string;
  title?: string;
  description?: string;
  imageUrl?: string;
}

export interface Project extends ProjectCard {
  pageHero?: PageHeroOverride;
  /** One of the built-in causes, or a custom cause typed by the admin ("Other"). */
  category: CauseCategory | (string & {});
  featured: boolean;
  longDescription: string[];
  objectives: string[];
  beneficiaries: string;
  startDate?: string;
  endDate?: string;
  milestones: Milestone[];
  updates: ProjectUpdate[];
  gallery: GalleryImage[];
  branches?: Branch[];
}

export type ArticleCategory = "news" | "announcement" | "story" | "article";

export interface Article {
  slug: string;
  title: string;
  excerpt: string;
  category: ArticleCategory;
  author: string;
  publishedAt: string; // ISO date
  imageUrl?: string;
  imageAlt?: string;
  featured: boolean;
  body: ContentBlock[];
}

export interface Faq {
  question: string;
  answer: string;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageCount: number;
}

export type ReportCategory = "annual" | "financial" | "impact" | "project" | "transparency";

export interface AnnualReport {
  id: string;
  slug: string;
  title: string;
  year: number;
  category: ReportCategory;
  description: string;
  pdfUrl: string;
  coverUrl?: string;
}

/** A promo banner for something in the library (app, software, book, link). Shown on project pages and the home page. */
export interface LibraryAd {
  id: string;
  title: string;
  description: string;
  imageUrl?: string;
  imageAlt?: string;
  /** Where the banner opens. Always an https:// link. */
  href: string;
  /** Library section label, for example "Desktop Software". */
  sectionLabel: string;
  /** Button text: the admin's own, or Read / Open / Download / Visit by section. */
  actionLabel: string;
  /** True when the picture already carries its own text, so no title or button is drawn on top. */
  plain: boolean;
  /** Added in the last 14 days. */
  isNew: boolean;
}
