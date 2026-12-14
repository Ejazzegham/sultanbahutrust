import Link from "next/link";
import { Clock3, Search } from "lucide-react";
import { Container } from "@/components/common/container";
import { PageHero } from "@/components/common/page-hero";
import { LibraryCard } from "@/components/library/library-card";
import { sectionIcons } from "@/components/library/section-icon";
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

type Section = (typeof librarySections)[number];

/** Hands a section's binding colours to everything inside it. */
const colours = (s: Section) => ({ "--tone": s.tone, "--deep": s.deep, "--tint": s.tint }) as React.CSSProperties;
const countLabel = (n: number) => (n === 0 ? "Coming soon" : `${n} ${n === 1 ? "item" : "items"}`);

export default async function LibraryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const q = firstParam(sp.q)?.slice(0, 100);
  const section = oneOf(firstParam(sp.section), librarySections.map((s) => s.key));
  const items = await listLibrary(q);
  const count = (key: Section["key"]) => items.filter((i) => i.section === key).length;
  const matching = librarySections.filter((s) => (!section || s.key === section) && (!q || count(s.key) > 0));
  // On the full library, sections with nothing in them yet are gathered into one compact row at the end.
  const browsingAll = !section && !q;
  const shown = browsingAll ? matching.filter((s) => count(s.key) > 0) : matching;
  const upcoming = browsingAll ? librarySections.filter((s) => count(s.key) === 0) : [];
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

      <Container className="py-8 sm:py-12">
        {/* The shelf: one bound volume for each section. */}
        <nav aria-label="Library sections">
          <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-7 lg:items-end lg:gap-3 lg:px-3">
            {librarySections.map((s) => {
              const Icon = sectionIcons[s.key];
              const active = section === s.key;
              return (
                <li key={s.key} style={colours(s)} className="last:col-span-2 sm:last:col-span-1">
                  <Link href={active ? href() : href(s.key)} aria-current={active ? "true" : undefined}
                    className={cn(
                      "relative flex h-full items-center gap-3 overflow-hidden rounded-xl bg-gradient-to-br from-(--tone) to-(--deep) p-3 text-white transition-transform duration-300 motion-reduce:transition-none",
                      "lg:h-48 lg:flex-col lg:justify-between lg:rounded-b-sm lg:rounded-t-2xl lg:bg-gradient-to-r lg:from-(--deep) lg:via-(--tone) lg:to-(--deep) lg:px-2 lg:pb-7 lg:pt-7 lg:text-center lg:hover:-translate-y-2",
                      active && "ring-2 ring-gold-500 ring-offset-2 lg:-translate-y-2",
                    )}>
                    {/* gilt bands on the spine */}
                    <span aria-hidden className="absolute inset-x-0 top-3 hidden h-1 border-y border-gold-400/80 lg:block" />
                    <span aria-hidden className="absolute inset-x-0 bottom-3 hidden h-1 border-y border-gold-400/80 lg:block" />
                    <span className="grid size-10 shrink-0 place-items-center rounded-full border border-gold-400/70 bg-white/10 text-gold-400 lg:size-12">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <span className="min-w-0 lg:contents">
                      <span className="block text-sm font-semibold leading-tight lg:text-[0.95rem]">{s.label}</span>
                      <span className="mt-0.5 block text-xs text-white/75">{countLabel(count(s.key))}</span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
          <div aria-hidden className="hidden h-3 rounded-sm bg-gradient-to-b from-gold-400 to-gold-600 shadow-[0_12px_18px_-10px_rgb(3_40_26/0.5)] lg:block" />
        </nav>

        {(q || section) && <p className="mt-6 text-sm"><Link href="/library" className="font-semibold text-brand-700 hover:underline">Show the whole library</Link></p>}
        {!browsingAll && shown.length === 0 && <p role="status" className="mt-10 text-center text-muted">Nothing matches your search. Try a different word.</p>}

        {shown.map((s) => {
          const list = items.filter((i) => i.section === s.key);
          const Icon = sectionIcons[s.key];
          return (
            <section key={s.key} aria-labelledby={`lib-${s.key}`} style={colours(s)} className="mt-8 overflow-hidden rounded-3xl bg-(--tint) sm:mt-10">
              <div className="flex items-center gap-4 bg-gradient-to-r from-(--deep) to-(--tone) px-4 py-4 text-white sm:px-7 sm:py-5">
                <span className="grid size-11 shrink-0 place-items-center rounded-full border border-gold-400/70 bg-white/10 text-gold-400 sm:size-12">
                  <Icon className="size-5" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 id={`lib-${s.key}`} className="text-xl font-semibold sm:text-2xl">{s.label}</h2>
                  <p className="mt-0.5 text-sm text-white/80">{s.text}</p>
                </div>
                <span className="hidden shrink-0 rounded-full border border-white/25 px-3 py-1 text-xs font-semibold sm:block">{countLabel(list.length)}</span>
              </div>
              {list.length ? (
                <ul className="grid gap-4 p-4 sm:grid-cols-2 sm:gap-5 sm:p-6 lg:grid-cols-3 xl:grid-cols-4">
                  {list.map((i) => <li key={i.id}><LibraryCard item={i} action={s.action} /></li>)}
                </ul>
              ) : (
                <div className="px-5 py-14 text-center">
                  <Clock3 className="mx-auto size-7 text-(--tone)" aria-hidden />
                  <p className="mt-3 text-lg font-semibold text-(--deep)">{s.label} will be added here soon</p>
                  <p className="mt-1 text-sm text-muted">Choose another section from the shelf above.</p>
                </div>
              )}
            </section>
          );
        })}

        {upcoming.length > 0 && (
          <section aria-labelledby="lib-upcoming" className="mt-12">
            <h2 id="lib-upcoming" className="text-xl font-semibold text-brand-950 sm:text-2xl">Being prepared</h2>
            <p className="mt-1 text-sm text-muted">These sections will be filled soon.</p>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {upcoming.map((s) => {
                const Icon = sectionIcons[s.key];
                return (
                  <li key={s.key} style={colours(s)} className="flex gap-4 rounded-2xl border-l-4 border-(--tone) bg-(--tint) p-4">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full bg-(--tone) text-white"><Icon className="size-5" aria-hidden /></span>
                    <div>
                      <h3 className="font-semibold leading-snug text-(--deep)">{s.label}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-muted">{s.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
      </Container>
    </>
  );
}
