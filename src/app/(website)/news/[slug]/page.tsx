import { textDirection } from "@/lib/script";
import { AuthorName } from "@/components/common/author-name";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, CalendarDays, Clock, UserRound } from "lucide-react";
import { Container } from "@/components/common/container";
import { ContentBlocks } from "@/components/common/content-blocks";
import { Reveal } from "@/components/common/motion";
import { MediaImage } from "@/components/common/media-image";
import { PageHero } from "@/components/common/page-hero";
import { ShareButtons } from "@/components/common/share-buttons";
import { ArticleCard, readingMinutes } from "@/components/news/article-card";
import { ReadingProgress } from "@/components/news/reading-progress";
import { Badge } from "@/components/ui/badge";
import { articleCategories, labelFor } from "@/config/categories";
import { siteConfig } from "@/config/site";
import { formatDate } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";
import { getArticle, listRelatedArticles } from "@/services/content";
import { InlineText } from "@/components/common/inline-text";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const a = await getArticle(slug);
  if (!a) return { title: "Article not found", robots: { index: false } };
  return pageMetadata({ title: a.title, description: a.excerpt, path: `/news/${a.slug}`, image: a.imageUrl, type: "article", publishedTime: a.publishedAt });
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  const related = await listRelatedArticles(article);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: article.title,
    datePublished: article.publishedAt,
    author: { "@type": "Organization", name: article.author },
    publisher: { "@type": "Organization", name: siteConfig.name },
    mainEntityOfPage: `${siteConfig.url}/news/${article.slug}`,
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <ReadingProgress />
      <PageHero teaser art="/images/hero/news.webp" title={article.title} description={article.excerpt || undefined} crumbs={[{ label: "News & Articles", href: "/news" }, { label: article.title }]}>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/90">
          <Badge tone="upcoming">{labelFor(articleCategories, article.category)}</Badge>
          <span className="inline-flex items-center gap-1"><UserRound className="size-4" aria-hidden /> <AuthorName name={article.author} /></span>
          <span className="inline-flex items-center gap-1"><Clock className="size-4" aria-hidden /> {readingMinutes(article)} min read</span>
          <time dateTime={article.publishedAt} className="inline-flex items-center gap-1"><CalendarDays className="size-4" aria-hidden /> {formatDate(article.publishedAt)}</time>
        </div>
      </PageHero>
      <Container className="py-10 sm:py-14">
        <article className="mx-auto max-w-3xl">
          <Link href="/news" className="group mb-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:underline">
            <ArrowLeft className="size-4 transition-transform group-hover:-translate-x-1" aria-hidden /> All news
          </Link>
          <Reveal>
            <div className="relative aspect-[16/9] overflow-hidden rounded-[2rem] border border-line shadow-lift">
              <MediaImage src={article.imageUrl} alt={article.imageAlt ?? article.title} sizes="(min-width:768px) 48rem, 100vw" priority />
            </div>
          </Reveal>
          <p {...textDirection(article.excerpt)} className="read-lead mt-10 border-s-4 border-gold-500 ps-5 font-serif text-xl leading-relaxed text-brand-900 sm:text-2xl"><InlineText text={article.excerpt} /></p>
          <div className="mt-8"><ContentBlocks blocks={article.body} /></div>
          <div className="mt-12 flex flex-col gap-5 rounded-3xl border border-line bg-brand-50/60 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div className="flex items-center gap-3">
              <span aria-hidden className="inline-flex size-11 items-center justify-center rounded-full bg-brand-800 font-serif text-lg font-semibold text-gold-400 gold-text">{article.author.charAt(0)}</span>
              <div>
                <p className="text-sm font-semibold"><AuthorName name={article.author} /></p>
                <p className="text-xs text-muted">Published {formatDate(article.publishedAt)}</p>
              </div>
            </div>
            <ShareButtons path={`/news/${article.slug}`} title={article.title} />
          </div>
        </article>

        {related.length > 0 && (
          <section aria-labelledby="related-articles" className="mt-16">
            <div className="flex items-end justify-between gap-4">
              <h2 id="related-articles" className="text-3xl font-semibold">Related articles</h2>
              <Link href="/news" className="text-sm font-semibold text-brand-700 hover:underline">All news →</Link>
            </div>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((a) => (
                <li key={a.slug}><ArticleCard article={a} /></li>
              ))}
            </ul>
          </section>
        )}
      </Container>
    </>
  );
}
