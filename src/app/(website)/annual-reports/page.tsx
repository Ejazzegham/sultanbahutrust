import { pageHeroes } from "@/config/page-heroes";
import Link from "next/link";
import { ArrowRight, Download, Eye, FileText, Landmark, ShieldCheck, Sparkles } from "lucide-react";
import { Container } from "@/components/common/container";
import { FilterForm } from "@/components/common/filter-form";
import { Reveal } from "@/components/common/motion";
import { PageHero } from "@/components/common/page-hero";
import { Rosette } from "@/components/common/rosette";
import { ReportCard } from "@/components/reports/report-card";
import { Button } from "@/components/ui/button";
import { reportCategories, labelFor } from "@/config/categories";
import { reportStyle } from "@/config/report-style";
import { siteConfig } from "@/config/site";
import { cn, firstParam, oneOf } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";
import { listReports } from "@/services/content";

export const metadata = pageMetadata({
  title: "Annual Reports",
  description: "Annual, financial, impact and project reports and transparency documents from Hazrat Sultan Bahu Trust.",
  path: "/annual-reports",
});

type SP = Promise<Record<string, string | string[] | undefined>>;

const promises = [
  { Icon: ShieldCheck, title: "A registered charity", text: `Registered charity number ${siteConfig.charityNumber}.`, tone: "from-emerald-500 to-brand-900" },
  { Icon: Eye, title: "Published openly", text: "Reports are available for anyone to read.", tone: "from-sky-500 to-cyan-800" },
  { Icon: Download, title: "Free to download", text: "Preview online or download the full PDF.", tone: "from-amber-500 to-orange-700" },
];

export default async function AnnualReportsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const category = oneOf(firstParam(sp.category), reportCategories.map((c) => c.key));
  const yearRaw = Number.parseInt(firstParam(sp.year) ?? "", 10);
  const year = Number.isFinite(yearRaw) ? yearRaw : undefined;
  const [reports, all] = await Promise.all([listReports({ category, year }), listReports()]);
  const years = [...new Set(all.map((r) => r.year))].sort((a, b) => b - a).map((y) => ({ key: String(y), label: String(y) }));
  const filtering = !!category || !!year;
  const featured = !filtering ? reports[0] : undefined;
  const rest = featured ? reports.slice(1) : reports;

  return (
    <>
      <PageHero {...pageHeroes.reports} crumbs={[{ label: "Annual Reports" }]} />

      {/* Promise strip */}
      <Container className="relative z-10 -mt-10">
        <ul className="grid gap-4 md:grid-cols-3">
          {promises.map(({ Icon, title, text, tone }, i) => (
            <li key={title}>
              <Reveal delay={i * 0.08} className="h-full">
                <div className="flex h-full items-center gap-4 rounded-2xl border border-line bg-white p-5 shadow-lift">
                  <span className={cn("inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-white", tone)}><Icon className="size-6" aria-hidden /></span>
                  <div>
                    <h2 className="font-serif text-lg font-semibold">{title}</h2>
                    <p className="text-sm text-muted">{text}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>

      {/* Category tiles */}
      <section aria-labelledby="types-title" className="py-16 sm:py-20">
        <Container>
          <h2 id="types-title" className="text-3xl font-semibold text-brand-900 sm:text-4xl">Browse by type</h2>
          <span aria-hidden className="mt-4 block h-1 w-14 rounded-full bg-gold-500" />
          <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
            {reportCategories.map((c, i) => {
              const st = reportStyle[c.key];
              const active = category === c.key;
              return (
                <li key={c.key} className="last:col-span-2 md:last:col-span-1">
                  <Reveal delay={i * 0.06} className="h-full">
                    <Link
                      href={active ? "/annual-reports#reports" : `/annual-reports?category=${c.key}#reports`}
                      aria-current={active ? "true" : undefined}
                      className={cn("group relative isolate flex h-full min-h-44 flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br p-5 text-white shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-lift", st.grad, active && "ring-4 ring-gold-500 ring-offset-2")}
                    >
                      <div aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-70 [filter:brightness(2)]" />
                      <st.Icon aria-hidden className="absolute -bottom-5 -right-5 size-28 text-white/15 transition-transform duration-500 group-hover:scale-110 group-hover:-rotate-6" />
                      <span className="inline-flex size-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur"><st.Icon className="size-5" aria-hidden /></span>
                      <div>
                        <h3 className="font-serif text-lg font-semibold leading-snug">{c.label}</h3>
                        <p className="mt-1 text-xs text-white/80">{st.blurb}</p>
                      </div>
                    </Link>
                  </Reveal>
                </li>
              );
            })}
          </ul>
        </Container>
      </section>

      {/* Reports */}
      <section id="reports" aria-labelledby="reports-title" className="scroll-mt-24 bg-brand-50 pb-20 pt-16 sm:pb-28 sm:pt-20">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="reports-title" className="text-3xl font-semibold text-brand-900 sm:text-4xl">
                {category ? labelFor(reportCategories, category) : "Latest reports"}
              </h2>
              <span aria-hidden className="mt-4 block h-1 w-14 rounded-full bg-gold-500" />
            </div>
          </div>

          {all.length === 0 ? (
            <Reveal className="mt-10">
              <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand-700 via-brand-900 to-brand-950 px-6 py-16 text-center text-white shadow-lift sm:px-12 sm:py-20">
                <div aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-60" />
                <Rosette className="pointer-events-none absolute -right-24 top-1/2 -z-10 size-[28rem] -translate-y-1/2 text-gold-500/30" />
                <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-gold-500 text-brand-950"><Sparkles className="size-7" aria-hidden /></span>
                <h3 className="mt-6 text-3xl font-semibold sm:text-4xl">Our first reports are on the way</h3>
                <p className="mx-auto mt-4 max-w-xl text-lg text-white/75">Annual, financial, impact and project reports will be published here as soon as the Trust uploads them.</p>
                <Button asChild variant="gold" size="lg" className="mt-8"><Link href="/contact">Ask about reports <ArrowRight /></Link></Button>
              </div>
            </Reveal>
          ) : (
            <>
              <div className="mt-8"><FilterForm action="/annual-reports#reports" placeholder="" selects={[
                { name: "category", label: "Type", allLabel: "All types", value: category, options: reportCategories },
                { name: "year", label: "Year", allLabel: "All years", value: year ? String(year) : undefined, options: years },
              ]} /></div>

              {reports.length === 0 && (
                <div className="mt-8 rounded-3xl border border-dashed border-brand-600/30 bg-white px-6 py-14 text-center">
                  <FileText className="mx-auto size-9 text-brand-700" aria-hidden />
                  <h3 className="mt-4 text-xl font-semibold text-brand-900">No reports match your filters</h3>
                </div>
              )}

              {featured && (() => {
                const st = reportStyle[featured.category];
                return (
                  <Reveal className="mt-10">
                    <article className="grid overflow-hidden rounded-[2rem] border border-line bg-white shadow-lift md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                      <div className={cn("relative isolate flex min-h-64 flex-col justify-end overflow-hidden bg-gradient-to-br p-8 text-white", st.grad)}>
                        <div aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-80 [filter:brightness(2)]" />
                        <st.Icon aria-hidden className="absolute -right-6 -top-6 size-48 text-white/15" />
                        <span className="font-serif text-7xl font-semibold leading-none sm:text-8xl">{featured.year}</span>
                        <span className="mt-2 text-sm font-semibold text-white/85">{labelFor(reportCategories, featured.category)}</span>
                      </div>
                      <div className="flex flex-col justify-center gap-4 p-8 sm:p-10">
                        <span className={cn("inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold", st.soft, st.text)}><Sparkles className="size-3.5" aria-hidden /> Latest</span>
                        <h3 className="text-3xl font-semibold leading-tight text-brand-900">{featured.title}</h3>
                        <p className="text-lg text-ink/75">{featured.description}</p>
                        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                          <Button asChild variant="gold" size="lg"><a href={featured.pdfUrl} download><Download /> Download PDF</a></Button>
                          <Button asChild variant="outline" size="lg"><a href={featured.pdfUrl} target="_blank" rel="noopener noreferrer"><Eye /> Preview</a></Button>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })()}

              {rest.length > 0 && (
                <ul className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((r) => (<li key={r.id}><ReportCard report={r} /></li>))}
                </ul>
              )}
            </>
          )}
        </Container>
      </section>

      {/* Closing band */}
      <section aria-labelledby="questions-title" className="relative isolate overflow-hidden bg-brand-950 py-20 text-white sm:py-24">
        <div aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-60" />
        <Rosette className="pointer-events-none absolute -left-40 top-1/2 -z-10 size-[36rem] -translate-y-1/2 text-gold-500/25" />
        <Container className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_auto]">
          <Reveal>
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-gold-500 text-brand-950"><Landmark className="size-6" aria-hidden /></span>
            <h2 id="questions-title" className="mt-5 max-w-2xl text-3xl font-semibold leading-tight sm:text-4xl">Questions about how the Trust is run?</h2>
            <p className="mt-3 max-w-xl text-lg text-white/75">Hazrat Sultan Bahu Trust is a registered charity, number {siteConfig.charityNumber}. If you would like to know more, we are glad to help.</p>
          </Reveal>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild variant="gold" size="lg"><Link href="/contact">Contact us <ArrowRight /></Link></Button>
            <Button asChild variant="glass" size="lg"><Link href="/about">About the Trust</Link></Button>
          </div>
        </Container>
      </section>
    </>
  );
}
