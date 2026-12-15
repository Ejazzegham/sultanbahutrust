import Link from "next/link";
import { FolderOpen, LayoutGrid, List } from "lucide-react";
import { Container } from "@/components/common/container";
import { EmptyState } from "@/components/common/empty-state";
import { FilterForm } from "@/components/common/filter-form";
import { statusMeta } from "@/components/home/project-card";
import { FeaturedShowcase, type FeaturedSlide } from "@/components/projects/featured-showcase";
import { ProjectListItem } from "@/components/projects/project-list-item";
import { ShowcaseCard } from "@/components/projects/showcase-card";
import { causeCategories, labelFor, projectStatuses } from "@/config/categories";
import { pageHeroes } from "@/config/page-heroes";
import { cn, firstParam, oneOf, formatMoney, percentFunded } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";
import { listProjects } from "@/services/content";

export const metadata = pageMetadata({
  title: "Projects",
  description: "Ongoing, completed and upcoming projects by Sultan Bahu Trust, with locations and funding progress.",
  path: "/projects",
});

type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function ProjectsPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const q = firstParam(sp.q);
  const status = oneOf(firstParam(sp.status), projectStatuses.map((s) => s.key));
  const view = firstParam(sp.view) === "list" ? "list" : "grid";

  const all = await listProjects();
  // Causes shown as filter chips: the built-in ones first, then any cause an admin typed under "Other".
  const present = new Set(all.map((p) => p.category));
  const causes = [
    ...causeCategories.filter((c) => present.has(c.key)).map((c) => ({ key: c.key as string, label: c.label })),
    ...[...present].filter((k) => !causeCategories.some((c) => c.key === k)).sort().map((k) => ({ key: k as string, label: k as string })),
  ];
  const requested = firstParam(sp.category);
  const category = requested && present.has(requested) ? requested : undefined;
  const projects = await listProjects({ q, category, status });

  const featured: FeaturedSlide[] = all.filter((p) => p.featured).map((p) => ({
    slug: p.slug,
    title: p.title,
    location: p.location,
    description: p.description,
    imageUrl: p.imageUrl,
    category: labelFor(causeCategories, p.category),
    statusLabel: statusMeta[p.status].label,
    canDonate: p.status === "in-progress",
    raised: formatMoney(p.raised),
    target: formatMoney(p.target),
    pct: percentFunded(p.raised, p.target),
  }));

  const stats = [
    { label: "Projects", value: all.length },
    { label: "Raised so far", value: formatMoney(all.reduce((n, x) => n + x.raised, 0)) },
    { label: "In progress", value: all.filter((x) => x.status === "in-progress").length },
  ];

  const href = (over: { category?: string; view?: "grid" | "list" }) => {
    const params = new URLSearchParams();
    const cat = "category" in over ? over.category : category;
    const v = over.view ?? view;
    if (q) params.set("q", q);
    if (cat) params.set("category", cat);
    if (status) params.set("status", status);
    if (v === "list") params.set("view", "list");
    const qs = params.toString();
    return qs ? `/projects?${qs}#all-projects` : "/projects#all-projects";
  };
  const toggle = "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors";
  const chip = "inline-flex min-h-11 items-center gap-1.5 rounded-full border px-[18px] text-sm font-semibold transition-colors";
  const count = (key?: string) => (key ? all.filter((p) => p.category === key).length : all.length);

  return (
    <>
      <section className="relative isolate overflow-hidden bg-brand-950 bg-[radial-gradient(800px_380px_at_88%_0%,rgba(200,166,75,.3),transparent_70%)] pb-14 pt-12 text-white sm:pb-16 sm:pt-14">
        <svg aria-hidden viewBox="0 0 400 400" className="pointer-events-none absolute -right-10 -top-5 -z-10 w-[520px] max-w-none opacity-[.14]" fill="none" stroke="#e0c883" strokeWidth="1.2">
          <path d="M40 400V180a160 160 0 0 1 320 0v220M90 400V190a110 110 0 0 1 220 0v210M140 400V200a60 60 0 0 1 120 0v200M200 10v26M188 22h24" />
        </svg>
        <Container className="flex flex-wrap items-end justify-between gap-10">
          <div className="max-w-[41rem] flex-1 basis-[32rem]">
            <p className="flex items-center gap-3 text-[13px] font-bold uppercase tracking-[.2em] text-gold-400">
              <span aria-hidden className="h-px w-9 bg-gold-400" />{pageHeroes.projects.eyebrow}
            </p>
            <h1 className="ed-serif mt-4 text-4xl leading-[1.08] text-white sm:text-5xl lg:text-[3.6rem]">{pageHeroes.projects.title}</h1>
            <p className="mt-4 text-base leading-relaxed text-[#c9dccf] sm:text-[17px]">{pageHeroes.projects.description}</p>
          </div>
          <dl className="grid w-full grid-cols-3 divide-x divide-gold-400/30 rounded-2xl border border-gold-400/35 bg-white/[.04] sm:w-auto">
            {stats.map((s) => (
              <div key={s.label} className="flex flex-col-reverse px-4 py-4 sm:px-7 sm:py-[18px]">
                <dt className="mt-0.5 text-[11px] uppercase tracking-[.08em] text-[#c9dccf] sm:text-xs">{s.label}</dt>
                <dd className="ed-serif text-2xl text-gold-300 sm:text-[2.1rem]">{s.value}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      {featured.length > 0 && (
        <Container className="mt-8 sm:mt-10">
          <FeaturedShowcase slides={featured} />
        </Container>
      )}

      <Container className="pb-14 pt-12 sm:pt-16">
        <div id="all-projects" className="flex flex-wrap items-center justify-between gap-5">
          <div>
            <h2 className="ed-serif text-3xl text-brand-950 sm:text-[2.1rem]">All projects</h2>
            <p className="mt-1 text-sm text-muted" role="status" aria-live="polite">
              {projects.length} {projects.length === 1 ? "project" : "projects"} shown
            </p>
          </div>
          <nav aria-label="Filter by cause" className="flex flex-wrap gap-2.5">
            {[{ key: undefined as string | undefined, label: "All" }, ...causes].map((c) => {
              const on = (c.key ?? undefined) === category;
              return (
                <Link key={c.label} href={href({ category: c.key })} aria-current={on ? "true" : undefined} className={cn(chip, on ? "border-brand-950 bg-brand-950 text-gold-300" : "border-[#d9d2b6] bg-white text-brand-950 hover:border-gold-500")}>
                  {c.label} <span className="opacity-65">{count(c.key)}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-6">
          <FilterForm
            action="/projects"
            q={q}
            placeholder="Search by name or location…"
            hidden={{ view: view === "list" ? "list" : undefined, category }}
            selects={[{ name: "status", label: "Status", allLabel: "All statuses", value: status, options: projectStatuses }]}
          />
        </div>
        <div className="mt-5 flex justify-end">
          <div className="flex gap-1 rounded-full border border-line bg-white p-1" role="group" aria-label="Display mode">
            <Link href={href({ view: "grid" })} aria-current={view === "grid" ? "true" : undefined} className={cn(toggle, view === "grid" ? "bg-brand-800 text-white" : "hover:bg-brand-50")}>
              <LayoutGrid className="size-4" aria-hidden /> Grid
            </Link>
            <Link href={href({ view: "list" })} aria-current={view === "list" ? "true" : undefined} className={cn(toggle, view === "list" ? "bg-brand-800 text-white" : "hover:bg-brand-50")}>
              <List className="size-4" aria-hidden /> List
            </Link>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="mt-4">
            <EmptyState icon={FolderOpen} title="No projects match your filters" description="Try a different search term or clear the filters." />
          </div>
        ) : view === "grid" ? (
          <ul className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <li key={p.slug}><ShowcaseCard project={p} /></li>
            ))}
          </ul>
        ) : (
          <ul className="mt-5 space-y-5">
            {projects.map((p) => (
              <li key={p.slug}><ProjectListItem project={p} /></li>
            ))}
          </ul>
        )}
      </Container>

      <Container className="pb-14">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-[1.6rem] border border-gold-400/35 bg-gradient-to-br from-brand-800 to-brand-950 p-8 sm:p-11">
          <div className="max-w-xl flex-1 basis-80">
            <h2 className="ed-serif text-2xl text-white sm:text-3xl">Support a cause or give your time to the community.</h2>
            <p className="mt-2 text-[15px] text-[#c9dccf]">Every contribution goes to the project you choose.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/donate" className="inline-flex min-h-11 items-center rounded-full bg-gradient-to-br from-gold-300 to-gold-500 px-6 text-sm font-semibold text-brand-950">Donate</Link>
            <Link href="/volunteer" className="inline-flex min-h-11 items-center rounded-full border border-white/40 px-6 text-sm font-semibold text-white transition hover:bg-white/10">Volunteer</Link>
          </div>
        </div>
      </Container>
    </>
  );
}
