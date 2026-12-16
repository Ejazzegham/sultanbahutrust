import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { listAppeals } from "@/services/appeals";
import { listArticles, listCauses, listProjects } from "@/services/content";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url.replace(/\/$/, "");
  const [causes, projects, articles] = await Promise.all([listCauses(), listProjects(), listArticles({ pageSize: 1000 })]);
  const paths = [
    "", "/about", "/causes", "/projects", "/donate", "/library", "/library/shajra-mubarakah", "/news", "/contact", "/privacy", "/terms",
    ...(await listAppeals()).map((a) => `/appeals/${a.slug}`),
    ...causes.map((c) => `/causes/${c.slug}`),
    ...projects.map((p) => `/projects/${p.slug}`),
    ...articles.items.map((a) => `/news/${a.slug}`),
  ];
  return paths.map((path) => ({ url: `${base}${path}` }));
}
