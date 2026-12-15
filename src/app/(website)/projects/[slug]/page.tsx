import { DonateBox } from "@/components/common/donate-box";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CalendarDays, CheckCircle2, Circle, MapPin, ShieldCheck, Users } from "lucide-react";
import { Container } from "@/components/common/container";
import { FundingPanel } from "@/components/common/funding-panel";
import { BranchFinder } from "@/components/projects/branch-finder";
import { Gallery } from "@/components/common/gallery";
import { MediaImage } from "@/components/common/media-image";
import { PageHero } from "@/components/common/page-hero";
import { ShareButtons } from "@/components/common/share-buttons";
import { ProjectCard, statusMeta } from "@/components/home/project-card";
import { Badge } from "@/components/ui/badge";
import { causeCategories, labelFor } from "@/config/categories";
import { formatDate } from "@/lib/utils";
import { projectHeroLines } from "@/config/page-heroes";
import { pageMetadata } from "@/lib/seo";
import { getProject, listRelatedProjects } from "@/services/content";
import { listLibraryAds } from "@/services/library-ads";
import { LibraryAdsRail } from "@/components/library/library-ads-rail";
import type { ProjectStatus } from "@/types/content";
import { RichText } from "@/components/common/rich-text";

type Props = { params: Promise<{ slug: string }> };

const donateNote: Partial<Record<ProjectStatus, string>> = {
  upcoming: "Fundraising for this project has not opened yet.",
  completed: "This project is complete. Thank you to everyone who supported it.",
  "on-hold": "This project is on hold. Donations are paused until work resumes.",
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found", robots: { index: false } };
  return pageMetadata({ title: project.title, description: project.description, path: `/projects/${project.slug}`, image: project.imageUrl });
}

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) notFound();
  const [related, libraryAds] = await Promise.all([listRelatedProjects(project), listLibraryAds()]);
  const meta = statusMeta[project.status];

  const card = "rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8";
  const open = project.status === "in-progress";
  const branches = project.branches ?? [];
  // Each project can set its own banner in Admin > Projects. Blank parts use the standard banner.
  const hero = project.pageHero;
  const heroArt = hero?.imageUrl || "/images/hero/projects.webp";
  const heroTitle = hero?.title || project.title;
  const heroEyebrow = hero?.eyebrow || labelFor(causeCategories, project.category);
  const heroLines = hero?.description || projectHeroLines(project.description, branches.length);
  const sections = [
    ["branches", "Branches", branches.length],
    ["about-project", "About", project.longDescription.length],
    ["objectives", "Objectives", project.objectives.length],
    ["timeline", "Timeline", project.milestones.length || project.startDate],
    ["updates", "Updates", true],
  ] as const;

  return (
    <>
      <PageHero art={heroArt} title={heroTitle} eyebrow={heroEyebrow} description={heroLines} crumbs={[{ label: "Projects", href: "/projects" }, { label: project.title }]}>
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Badge tone={meta.tone}>{meta.label}</Badge>
          <span className="inline-flex items-center gap-1 text-white/90"><MapPin className="size-4" aria-hidden /> {project.location}</span>
        </div>
      </PageHero>
      {branches.length > 0 && (
        <div className="border-b border-line bg-gradient-to-b from-brand-50 to-white">
          <Container className="py-10 sm:py-14"><BranchFinder branches={branches} projectTitle={project.title} /></Container>
        </div>
      )}
      <Container className="py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-12">
          <div className="min-w-0 space-y-8">
            <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-gold-500/40 shadow-lift">
              <MediaImage src={project.imageUrl} alt={project.title} sizes="(min-width:1024px) 60vw, 100vw" priority />
            </div>

            <nav aria-label="On this page" className="no-scrollbar sticky top-24 z-20 flex gap-1 overflow-x-auto rounded-full border border-line bg-white/95 p-1.5 shadow-card backdrop-blur">
              {sections.filter((s) => s[2]).map(([id, label]) => (
                <a key={id} href={`#${id}`} className="rounded-full px-4 py-2 text-sm font-semibold hover:bg-brand-800 hover:text-white">{label}</a>
              ))}
            </nav>

            {project.longDescription.length > 0 && <section id="about-project" className={`${card} scroll-mt-40 space-y-4`}>
              <h2 className="text-2xl font-semibold">About this project</h2>
              {project.longDescription.map((p, i) => (
                <p key={i} className="leading-relaxed text-ink/90">{p}</p>
              ))}
            </section>}

            {project.objectives.length > 0 && <section id="objectives" className={`${card} scroll-mt-40`}>
              <h2 className="text-2xl font-semibold">Objectives</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {project.objectives.map((o) => (
                  <li key={o} className="flex gap-3 rounded-2xl bg-brand-50 p-4"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden />{o}</li>
                ))}
              </ul>
            </section>}

            {project.beneficiaries && <section aria-labelledby="beneficiaries" className={`${card} flex gap-4`}>
              <Users className="size-8 shrink-0 text-brand-700" aria-hidden />
              <div>
                <h2 id="beneficiaries" className="text-xl font-semibold">Who benefits</h2>
                <p className="mt-1 text-muted">{project.beneficiaries}</p>
              </div>
            </section>}

            {(project.milestones.length > 0 || project.startDate) && <section id="timeline" className={`${card} scroll-mt-40`}>
              <h2 className="text-2xl font-semibold">Timeline &amp; milestones</h2>
              {(project.startDate || project.endDate) && (
                <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                  <span className="inline-flex items-center gap-1"><CalendarDays className="size-4" aria-hidden />
                    {project.startDate ? `Started ${formatDate(project.startDate)}` : "Start date to be announced"}
                  </span>
                  {project.endDate && <span>{project.status === "completed" ? "Completed" : "Expected"} {formatDate(project.endDate)}</span>}
                </p>
              )}
              <ol className="mt-5 space-y-4 border-l-2 border-brand-100 pl-6">
                {project.milestones.map((m) => (
                  <li key={m.title} className="relative">
                    <span className="absolute -left-[2.1rem] top-0.5 bg-white">
                      {m.done ? <CheckCircle2 className="size-5 text-brand-600" aria-label="Done" /> : <Circle className="size-5 text-muted" aria-label="Pending" />}
                    </span>
                    <p className={m.done ? "font-semibold" : "text-muted"}>{m.title}</p>
                    {m.date && <p className="text-xs text-muted">{formatDate(m.date)}</p>}
                  </li>
                ))}
              </ol>
            </section>}

            <section id="updates" className={`${card} scroll-mt-40`}>
              <h2 className="text-2xl font-semibold">Project updates</h2>
              {project.updates.length === 0 ? (
                <p className="mt-3 rounded-2xl bg-brand-50 p-4 text-sm text-muted">No updates have been posted yet.</p>
              ) : (
                <ul className="mt-4 space-y-4">
                  {project.updates.map((u) => (
                    <li key={u.id} className="rounded-2xl border border-line p-5">
                      <time dateTime={u.date} className="text-xs font-semibold uppercase tracking-wide text-brand-700">{formatDate(u.date)}</time>
                      <h3 className="mt-1 text-lg font-semibold"><RichText text={u.title} /></h3>
                      <p dir="auto" className="mt-1 text-sm text-muted"><RichText text={u.body} /></p>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <Gallery images={project.gallery} title="Project gallery" />

            <section aria-labelledby="donations" className="flex gap-4 rounded-3xl border border-gold-500/40 bg-gold-100/40 p-6">
              <ShieldCheck className="size-8 shrink-0 text-brand-700" aria-hidden />
              <div>
                <h2 id="donations" className="text-xl font-semibold">Donation summary</h2>
                <p className="mt-1 text-sm text-muted">
                  Funding totals on this page are calculated from verified donation records only. Donor names and personal details are never shown publicly.
                </p>
              </div>
            </section>
          </div>

          {/* 400 px column. The donation box and share buttons sit at the top; the rest of the column's length is filled with library promo banners. */}
          <aside className="flex min-w-0 flex-col gap-6" aria-label="Fundraising and library">
            <FundingPanel raised={project.raised} target={project.target} title={project.title} donateHref={`/donate?project=${project.slug}`} donateDisabledReason={donateNote[project.status]} />
            <ShareButtons path={`/projects/${project.slug}`} title={project.title} />
            <LibraryAdsRail ads={libraryAds} />
          </aside>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related-projects" className="mt-16">
            <div className="flex items-end justify-between gap-4">
              <h2 id="related-projects" className="text-3xl font-semibold">Related projects</h2>
              <Link href="/projects" className="text-sm font-semibold text-brand-700 hover:underline">All projects →</Link>
            </div>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p) => (
                <li key={p.slug}><ProjectCard project={p} /></li>
              ))}
            </ul>
          </section>
        )}
      </Container>
      {open && (
        <div className="sticky bottom-0 z-30 border-t border-line bg-white/95 p-3 backdrop-blur lg:hidden">
          <Link href={`/donate?project=${project.slug}`} className="flex h-12 items-center justify-center rounded-full bg-brand-800 font-semibold text-white"><DonateBox className="mr-2" />Donate to this project</Link>
        </div>
      )}
    </>
  );
}
