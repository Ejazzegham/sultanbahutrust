import Link from "next/link";
import { BookOpen, BookOpenText, Languages, Library, Link2, Monitor, ScrollText, Search, Smartphone } from "lucide-react";
import { Container } from "@/components/common/container";
import { PageHero } from "@/components/common/page-hero";
import { LibraryCard } from "@/components/library/library-card";
import { librarySections } from "@/config/library";
import { pageHeroes } from "@/config/page-heroes";
import { pageMetadata } from "@/lib/seo";
import { cn, firstParam, oneOf } from "@/lib/utils";
import { listLibrary } from "@/services/library";

export const metadata = pageMetadata({
  title: "Library",
  description: "Quran Pak, translations, tafseer, books, mobile apps and software from Sultan Bahu Trust.",
  path: "/library",
});

const icons = { quran: BookOpen, tarjuma: Languages, tafseer: ScrollText, books: Library, "mobile-apps": Smartphone, "desktop-software": Monitor, "other-links": Link2 };

export default async function LibraryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = firstParam(sp.q)?.slice(0, 100);
  const section = oneOf(firstParam(sp.section), librarySections.map((s) => s.key));
  const items = await listLibrary(q);
  const shown = librarySections.filter((s) => (!section || s.key === section) && (!q || items.some((i) => i.section === s.key)));
  const href = (key?: string) => {
    const p = new URLSearchParams({ ...(q && { q }), ...(key && { section: key }) }).toString();
    return p ? `/library?${p}` : "/library";
  };

  return (
    <>
      <PageHero art="/images/hero/library.webp" {...pageHeroes.library} crumbs={[{ label: "Library" }]}>
        <form action="/library" method="get" role="search" className="flex max-w-xl items-center gap-2 rounded-full border border-white/25 bg-white/10 p-1.5 backdrop-blur focus-within:border-gold-400">
          <label htmlFor="library-q" className="sr-only">Search the library</label>
          <Search aria-hidden className="ml-3 size-4 shrink-0 text-gold-400" />
          <input id="library-q" name="q" defaultValue={q} maxLength={100} placeholder="Search books, tafseer, apps…" className="h-10 min-w-0 flex-1 bg-transparent px-2 text-sm text-white placeholder:text-white/60 focus:outline-none" />
          <button type="submit" className="h-10 shrink-0 rounded-full bg-gold-500 px-5 text-sm font-semibold text-brand-950 hover:bg-gold-400">Search</button>
        </form>
      </PageHero>

      <Container className="py-10 sm:py-14">
        <nav aria-label="Library sections" className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {librarySections.map((s) => {
            const Icon = icons[s.key];
            const active = section === s.key;
            const count = items.filter((i) => i.section === s.key).length;
            return (
              <Link key={s.key} href={active ? href() : href(s.key)} aria-current={active ? "true" : undefined}
                className={cn("flex flex-col items-center gap-2 rounded-t-[2.5rem] rounded-b-2xl border px-3 pb-4 pt-5 text-center transition-colors",
                  active ? "border-gold-500 bg-brand-900 text-white" : "border-line bg-white text-brand-950 shadow-card hover:border-gold-500")}>
                <span className={cn("grid size-12 place-items-center rounded-full", active ? "bg-gold-500 text-brand-950" : "bg-brand-50 text-brand-800")}><Icon className="size-5" aria-hidden /></span>
                <span className="text-sm font-semibold leading-tight">{s.label}</span>
                <span className={cn("text-xs", active ? "text-white/70" : "text-muted")}>{count} {count === 1 ? "item" : "items"}</span>
              </Link>
            );
          })}
        </nav>

        {(q || section) && <p className="mt-5 text-sm"><Link href="/library" className="font-semibold text-brand-700 hover:underline">Show the whole library</Link></p>}
        {shown.length === 0 && <p role="status" className="mt-10 text-center text-muted">Nothing matches your search. Try a different word.</p>}

        {shown.map((s) => {
          const list = items.filter((i) => i.section === s.key);
          return (
            <section key={s.key} aria-labelledby={`lib-${s.key}`} className="mt-14">
              <div className="border-b border-gold-500/50 pb-3">
                <h2 id={`lib-${s.key}`} className="text-2xl font-semibold text-brand-950 sm:text-3xl">{s.label}</h2>
                <p className="mt-1 text-sm text-muted">{s.text}</p>
              </div>
              {list.length ? (
                <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {list.map((i) => <li key={i.id}><LibraryCard item={i} action={s.action} /></li>)}
                </ul>
              ) : (
                <p className="mt-6 flex items-center justify-center gap-3 rounded-3xl border border-dashed border-gold-500/60 bg-brand-50 px-5 py-8 text-center text-sm text-muted">
                  <BookOpenText className="size-5 shrink-0 text-gold-600" aria-hidden /> {s.label} will be added here soon.
                </p>
              )}
            </section>
          );
        })}
      </Container>
    </>
  );
}
