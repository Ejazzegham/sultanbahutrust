import { textDirection } from "@/lib/script";
import Link from "next/link";
import { ArrowRight, CalendarDays, Clock } from "lucide-react";
import { MediaImage } from "@/components/common/media-image";
import { articleCategories, labelFor } from "@/config/categories";
import { cn, formatDate } from "@/lib/utils";
import type { Article } from "@/types/content";
import { RichText } from "@/components/common/rich-text";

/** Rough reading time from the article body (about 200 words a minute). */
export function readingMinutes(article: Pick<Article, "body" | "excerpt">) {
  const words = [article.excerpt, ...article.body.map((b) => b.text)].join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

const zoom = "transition-transform duration-700 ease-out group-hover:scale-105";

export function ArticleCard({ article, large }: { article: Article; large?: boolean }) {
  const href = `/news/${article.slug}`;
  const category = labelFor(articleCategories, article.category);
  const minutes = readingMinutes(article);

  if (large) {
    return (
      <article className="group relative isolate grid overflow-hidden rounded-[2rem] border border-brand-900/40 bg-brand-950 text-white shadow-lift md:grid-cols-2">
        <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[26rem]">
          <MediaImage src={article.imageUrl} alt={article.imageAlt ?? article.title} sizes="(min-width:768px) 45vw, 92vw" priority className={zoom} />
          <span className="absolute left-4 top-4 inline-flex items-center rounded-full bg-gold-500 px-3 py-1 text-xs font-bold uppercase tracking-wider text-brand-950 shadow-lg">Featured</span>
        </div>
        <div className="relative flex flex-col justify-center gap-4 p-7 sm:p-10">
          <div aria-hidden className="bg-lattice mask-fade-radial pointer-events-none absolute inset-0 -z-10 opacity-60" />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-white/70">
            <span className="rounded-full border border-gold-500/50 px-3 py-1 font-semibold text-gold-400 gold-text">{category}</span>
            <time dateTime={article.publishedAt} className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5" aria-hidden />{formatDate(article.publishedAt)}</time>
            <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5" aria-hidden />{minutes} min read</span>
          </div>
          <h3 {...textDirection(article.title)} className="read-feature-title font-serif text-3xl font-semibold leading-tight sm:text-4xl">
            <Link href={href} className="after:absolute after:inset-0 hover:text-gold-400 hover:gold-text"><RichText text={article.title} /></Link>
          </h3>
          <p {...textDirection(article.excerpt)} className="read-feature-excerpt line-clamp-4 text-base leading-relaxed text-white/75"><RichText text={article.excerpt.replace(/\*\*/g, "")} /></p>
          <span className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-gold-400 gold-text">
            Read the story <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden />
          </span>
        </div>
      </article>
    );
  }

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition duration-300 hover:-translate-y-1.5 hover:border-gold-500/50 hover:shadow-lift">
      <div className="relative aspect-[16/10] overflow-hidden">
        <MediaImage src={article.imageUrl} alt={article.imageAlt ?? article.title} sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 92vw" className={zoom} />
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-brand-800 shadow-sm backdrop-blur">{category}</span>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-6">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
          <time dateTime={article.publishedAt} className="inline-flex items-center gap-1.5"><CalendarDays className="size-3.5" aria-hidden />{formatDate(article.publishedAt)}</time>
          <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5" aria-hidden />{minutes} min read</span>
        </div>
        <h3 {...textDirection(article.title)} className="read-card-title line-clamp-2 font-serif text-xl font-semibold leading-snug text-ink">
          <Link href={href} className="after:absolute after:inset-0 group-hover:text-brand-700"><RichText text={article.title} /></Link>
        </h3>
        <p {...textDirection(article.excerpt)} className="read-card-excerpt line-clamp-3 text-sm leading-relaxed text-muted"><RichText text={article.excerpt.replace(/\*\*/g, "")} /></p>
        <span className={cn("mt-auto inline-flex items-center gap-2 pt-3 text-sm font-semibold text-brand-700")}>
          Read more <ArrowRight className="size-4 transition-transform duration-300 group-hover:translate-x-1.5" aria-hidden />
        </span>
      </div>
      <span aria-hidden className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 gold-foil transition-transform duration-500 group-hover:scale-x-100" />
    </article>
  );
}
