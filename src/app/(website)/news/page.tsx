import { pageHeroes } from "@/config/page-heroes";
import Link from "next/link";
import { Newspaper, Search } from "lucide-react";
import { Container } from "@/components/common/container";
import { EmptyState } from "@/components/common/empty-state";
import { Stagger, StaggerItem } from "@/components/common/motion";
import { PageHero } from "@/components/common/page-hero";
import { Pagination } from "@/components/common/pagination";
import { Newsletter } from "@/components/home/newsletter";
import { ArticleCard } from "@/components/news/article-card";
import { articleCategories } from "@/config/categories";
import { cn, firstParam, oneOf } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";
import { listArticles } from "@/services/content";

export const metadata = pageMetadata({
  title: "News & Articles",
  description: "Updates, stories and announcements from Sultan Bahu Trust.",
  path: "/news",
});

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function NewsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = firstParam(sp.q);
  const category = oneOf(firstParam(sp.category), articleCategories.map((c) => c.key));
  const pageNum = Number.parseInt(firstParam(sp.page) ?? "1", 10);
  const { items, total, page, pageCount } = await listArticles({ q, category, page: Number.isFinite(pageNum) ? pageNum : 1 });

  const showLead = page === 1 && !q && !category;
  const lead = showLead ? (items.find((a) => a.featured) ?? items[0]) : undefined;
  const rest = lead ? items.filter((a) => a.slug !== lead.slug) : items;

  const chip = "inline-flex h-10 shrink-0 items-center rounded-full border px-5 text-sm font-semibold transition duration-200";
  const chipHref = (key?: string) => {
    const p = new URLSearchParams();
    if (q) p.set("q", q);
    if (key) p.set("category", key);
    const qs = p.toString();
    return qs ? `/news?${qs}` : "/news";
  };
  const filtered = !!q || !!category;

  return (
    <>
      <PageHero art="/images/hero/news.webp" {...pageHeroes.news} crumbs={[{ label: "News & Articles" }]}>
        <form action="/news" method="get" role="search" className="flex max-w-xl items-center gap-2 rounded-full border border-white/25 bg-white/10 p-1.5 backdrop-blur transition-colors focus-within:border-gold-400 focus-within:bg-white/15">
          {category && <input type="hidden" name="category" value={category} />}
          <label htmlFor="news-q" className="sr-only">Search articles</label>
          <Search aria-hidden className="ml-3 size-4 shrink-0 text-gold-400 gold-text" />
          <input id="news-q" name="q" defaultValue={q} placeholder="Search news and stories…" maxLength={100} className="h-10 min-w-0 flex-1 bg-transparent px-2 text-sm text-white placeholder:text-white/60 focus:outline-none" />
          <button type="submit" className="h-10 shrink-0 rounded-full bg-gold-500 px-5 text-sm font-semibold text-brand-950 transition-colors hover:bg-gold-400">Search</button>
        </form>
      </PageHero>

      <Container className="py-10 sm:py-14">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <nav aria-label="Article categories" className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
            <Link href={chipHref()} aria-current={!category ? "true" : undefined} className={cn(chip, !category ? "border-brand-800 bg-brand-800 text-white shadow-[0_8px_20px_-10px_rgb(7_91_53/0.8)]" : "border-line bg-white hover:-translate-y-0.5 hover:border-brand-600/40 hover:bg-brand-50")}>All</Link>
            {articleCategories.map((c) => (
              <Link key={c.key} href={chipHref(c.key)} aria-current={category === c.key ? "true" : undefined} className={cn(chip, category === c.key ? "border-brand-800 bg-brand-800 text-white shadow-[0_8px_20px_-10px_rgb(7_91_53/0.8)]" : "border-line bg-white hover:-translate-y-0.5 hover:border-brand-600/40 hover:bg-brand-50")}>
                {c.label}
              </Link>
            ))}
          </nav>
          <p className="shrink-0 text-sm text-muted" role="status" aria-live="polite">
            {total} {total === 1 ? "article" : "articles"} found
            {filtered && <> · <Link href="/news" className="font-semibold text-brand-700 hover:underline">Clear filters</Link></>}
          </p>
        </div>

        {total === 0 ? (
          <div className="mt-8"><EmptyState icon={Newspaper} title="No articles found" description="Try a different search term or category." /></div>
        ) : (
          <div className="mt-8 space-y-8">
            {lead && <Stagger><StaggerItem><ArticleCard article={lead} large /></StaggerItem></Stagger>}
            {rest.length > 0 && (
              <Stagger as="ul" gap={0.08} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {rest.map((a) => (
                  <StaggerItem as="li" key={a.slug}><ArticleCard article={a} /></StaggerItem>
                ))}
              </Stagger>
            )}
            <Pagination basePath="/news" page={page} pageCount={pageCount} params={{ q, category }} />
          </div>
        )}
      </Container>
      <Newsletter />
    </>
  );
}
