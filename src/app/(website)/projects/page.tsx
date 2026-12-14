import Link from "next/link";
import { FolderOpen, LayoutGrid, List } from "lucide-react";
import { Container } from "@/components/common/container";
import { EmptyState } from "@/components/common/empty-state";
import { FilterForm } from "@/components/common/filter-form";
import { PageHero } from "@/components/common/page-hero";
import { ProjectCard } from "@/components/home/project-card";
import { ProjectListItem } from "@/components/projects/project-list-item";
import { causeCategories, projectStatuses } from "@/config/categories";
import { pageHeroes } from "@/config/page-heroes";
import { cn, firstParam, oneOf } from "@/lib/utils";
import { pageMetadata } from "@/lib/seo";
import { formatMoney } from "@/lib/utils";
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
  const category = oneOf(firstParam(sp.category), causeCategories.map((c) => c.key));
  const status = oneOf(firstParam(sp.status), projectStatuses.map((s) => s.key));
  const featured = firstParam(sp.featured) === "1";
  const view = firstParam(sp.view) === "list" ? "list" : "grid";
  const projects = await listProjects({ q, category, status, featured });

  const all = await listProjects();
  const summary = [
    { label: "In progress", value: all.filter((x) => x.status === "in-progress").length },
    { label: "Completed", value: all.filter((x) => x.status === "completed").length },
    { label: "Raised across projects", value: formatMoney(all.reduce((n, x) => n + x.raised, 0)) },
  ];

  const viewHref = (v: "grid" | "list") => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (category) params.set("category", category);
    if (status) params.set("status", status);
    if (featured) params.set("featured", "1");
    if (v === "list") params.set("view", "list");
    const qs = params.toString();
    return qs ? `/projects?${qs}` : "/projects";
  };
  const toggle = "inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors";

  return (
    <>
      <PageHero art="/images/hero/projects.webp" {...pageHeroes.projects} crumbs={[{ label: "Projects" }]} />
      <Container className="py-10 sm:py-12">
        <dl className="admin-hero mb-6 grid divide-y divide-white/15 overflow-hidden rounded-3xl text-white shadow-lift sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {summary.map((s) => (
            <div key={s.label} className="flex flex-col-reverse items-center p-5 text-center">
              <dt className="text-sm text-white/75">{s.label}</dt>
              <dd className="font-serif text-3xl font-semibold text-gold-400 gold-text">{s.value}</dd>
            </div>
          ))}
        </dl>
        <FilterForm
          action="/projects"
          q={q}
          placeholder="Search by name or location…"
          hidden={{ view: view === "list" ? "list" : undefined }}
          selects={[
            { name: "category", label: "Category", allLabel: "All categories", value: category, options: causeCategories },
            { name: "status", label: "Status", allLabel: "All statuses", value: status, options: projectStatuses },
            { name: "featured", label: "Highlights", allLabel: "All projects", value: featured ? "1" : undefined, options: [{ key: "1", label: "Featured only" }] },
          ]}
        />
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted" role="status" aria-live="polite">
            {projects.length} {projects.length === 1 ? "project" : "projects"} found
          </p>
          <div className="flex gap-1 rounded-full border border-line bg-white p-1" role="group" aria-label="Display mode">
            <Link href={viewHref("grid")} aria-current={view === "grid" ? "true" : undefined} className={cn(toggle, view === "grid" ? "bg-brand-800 text-white" : "hover:bg-brand-50")}>
              <LayoutGrid className="size-4" aria-hidden /> Grid
            </Link>
            <Link href={viewHref("list")} aria-current={view === "list" ? "true" : undefined} className={cn(toggle, view === "list" ? "bg-brand-800 text-white" : "hover:bg-brand-50")}>
              <List className="size-4" aria-hidden /> List
            </Link>
          </div>
        </div>
        {projects.length === 0 ? (
          <div className="mt-4">
            <EmptyState icon={FolderOpen} title="No projects match your filters" description="Try a different search term or clear the filters." />
          </div>
        ) : view === "grid" ? (
          <ul className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((p) => (
              <li key={p.slug}><ProjectCard project={p} /></li>
            ))}
          </ul>
        ) : (
          <ul className="mt-4 space-y-5">
            {projects.map((p) => (
              <li key={p.slug}><ProjectListItem project={p} /></li>
            ))}
          </ul>
        )}
      </Container>
    </>
  );
}
