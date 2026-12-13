/**
 * Content access layer. Pages call ONLY these functions.
 * Reads Firestore when the Admin SDK is configured (an empty database shows empty pages),
 * and sample content only when it is not.
 */
import { faqs, sampleArticleList, sampleCauseList, sampleProjectList } from "@/config/sample-content";
import { adminReady } from "@/lib/firebase/admin";
import { isoDate, millis, published } from "@/services/firestore";
import type { AnnualReport, Article, ArticleCategory, Cause, CauseCategory, Faq, Paged, Project, ProjectStatus, ReportCategory } from "@/types/content";

const causes = async () => (adminReady ? ((await published("causes")) as unknown as Cause[]) : sampleCauseList);
const projects = async () => (adminReady ? ((await published("projects")) as unknown as Project[]) : sampleProjectList);

async function articles(): Promise<Article[]> {
  if (!adminReady) return sampleArticleList;
  return (await published("news"))
    .filter((a) => millis(a.publishedAt) <= Date.now()) // scheduled articles stay hidden
    .map((a) => ({ ...a, publishedAt: isoDate(a.publishedAt) }) as unknown as Article);
}

const matches = (q: string | undefined, ...fields: string[]) =>
  !q || fields.join(" ").toLowerCase().includes(q.trim().toLowerCase());

const related = <T extends { slug: string; category: string }>(all: T[], item: T, limit: number) => {
  const others = all.filter((o) => o.slug !== item.slug);
  return [...others.filter((o) => o.category === item.category), ...others.filter((o) => o.category !== item.category)].slice(0, limit);
};

export async function listCauses(f: { q?: string; category?: CauseCategory; status?: "active" | "completed"; featured?: boolean } = {}): Promise<Cause[]> {
  return (await causes())
    .filter((c) => matches(f.q, c.title, c.summary) && (!f.category || c.category === f.category) && (!f.status || c.status === f.status) && (!f.featured || c.featured))
    .sort((a, b) => Number(b.featured) - Number(a.featured));
}

export async function getCause(slug: string): Promise<Cause | null> {
  return (await causes()).find((c) => c.slug === slug) ?? null;
}

export async function listRelatedCauses(cause: Cause, limit = 3): Promise<Cause[]> {
  return related((await causes()), cause, limit);
}

export async function listProjects(f: { q?: string; category?: CauseCategory; status?: ProjectStatus; featured?: boolean } = {}): Promise<Project[]> {
  return (await projects())
    .filter((p) => matches(f.q, p.title, p.location, p.description) && (!f.category || p.category === f.category) && (!f.status || p.status === f.status) && (!f.featured || p.featured))
    .sort((a, b) => Number(b.featured) - Number(a.featured));
}

export async function getProject(slug: string): Promise<Project | null> {
  return (await projects()).find((p) => p.slug === slug) ?? null;
}

export async function listRelatedProjects(project: Project, limit = 3): Promise<Project[]> {
  return related((await projects()), project, limit);
}

export async function listProjectsForCause(category: CauseCategory, limit = 3): Promise<Project[]> {
  return (await projects()).filter((p) => p.category === category).slice(0, limit);
}

export async function listArticles(f: { q?: string; category?: ArticleCategory; page?: number; pageSize?: number } = {}): Promise<Paged<Article>> {
  const pageSize = f.pageSize ?? 6;
  const filtered = (await articles())
    .filter((a) => matches(f.q, a.title, a.excerpt) && (!f.category || a.category === f.category))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(Math.max(1, f.page ?? 1), pageCount);
  return { items: filtered.slice((page - 1) * pageSize, page * pageSize), total: filtered.length, page, pageCount };
}

export async function getArticle(slug: string): Promise<Article | null> {
  return (await articles()).find((a) => a.slug === slug) ?? null;
}

export async function listRelatedArticles(article: Article, limit = 3): Promise<Article[]> {
  return related((await articles()), article, limit);
}

export async function listFaqs(): Promise<Faq[]> {
  return faqs;
}

/** Published reports, newest year first. Reports come only from the admin dashboard, so there is no sample list. */
export async function listReports(f: { category?: ReportCategory; year?: number } = {}): Promise<AnnualReport[]> {
  if (!adminReady) return [];
  const all = (await published("annualReports")).map((d) => ({ ...d, year: Number(d.year) || 0, description: String(d.description ?? ""), pdfUrl: String(d.pdfUrl ?? "") }) as unknown as AnnualReport);
  return all
    .filter((r) => r.pdfUrl && (!f.category || r.category === f.category) && (!f.year || r.year === f.year))
    .sort((a, b) => b.year - a.year);
}
