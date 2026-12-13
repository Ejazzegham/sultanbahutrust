import { causeHeroLines } from "@/config/page-heroes";
import { DonateBox } from "@/components/common/donate-box";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CheckCircle2, Users } from "lucide-react";
import { Container } from "@/components/common/container";
import { FundingPanel } from "@/components/common/funding-panel";
import { Gallery } from "@/components/common/gallery";
import { MediaImage } from "@/components/common/media-image";
import { PageHero } from "@/components/common/page-hero";
import { ShareButtons } from "@/components/common/share-buttons";
import { CauseCard } from "@/components/causes/cause-card";
import { ProjectCard } from "@/components/home/project-card";
import { Badge } from "@/components/ui/badge";
import { causeCategories, labelFor } from "@/config/categories";
import { pageMetadata } from "@/lib/seo";
import { getCause, listProjectsForCause, listRelatedCauses } from "@/services/content";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const cause = await getCause(slug);
  if (!cause) return { title: "Cause not found", robots: { index: false } };
  return pageMetadata({ title: cause.title, description: cause.summary, path: `/causes/${cause.slug}`, image: cause.imageUrl });
}

export default async function CauseDetailPage({ params }: Props) {
  const { slug } = await params;
  const cause = await getCause(slug);
  if (!cause) notFound();
  const [related, projects] = await Promise.all([listRelatedCauses(cause), listProjectsForCause(cause.category)]);
  const done = cause.status === "completed";

  const card = "rounded-3xl border border-line bg-white p-6 shadow-card sm:p-8";
  // A record saved without these fields must not crash the page.
  const about = Array.isArray(cause.description) ? cause.description : [];
  const objectives = cause.objectives ?? [];

  return (
    <>
      <PageHero art="/images/hero/causes.webp" title={cause.title} eyebrow={labelFor(causeCategories, cause.category)} description={causeHeroLines(cause.summary)} crumbs={[{ label: "Causes", href: "/causes" }, { label: cause.title }]} />
      <Container className="py-10 sm:py-14">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-12">
          <div className="min-w-0 space-y-8">
            <div className="relative aspect-[16/9] overflow-hidden rounded-3xl border border-gold-500/40 shadow-lift">
              <MediaImage src={cause.imageUrl} alt={cause.imageAlt ?? cause.title} sizes="(min-width:1024px) 60vw, 100vw" priority />
              {done && <Badge tone="completed" className="absolute left-4 top-4">Completed</Badge>}
            </div>
            {about.length > 0 && <section aria-labelledby="about-cause" className={`${card} space-y-4`}>
              <h2 id="about-cause" className="text-2xl font-semibold">About this cause</h2>
              {about.map((p, i) => (
                <p key={i} className="leading-relaxed text-ink/90">{p}</p>
              ))}
            </section>}
            {objectives.length > 0 && <section aria-labelledby="objectives" className={card}>
              <h2 id="objectives" className="text-2xl font-semibold">Objectives</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {objectives.map((o) => (
                  <li key={o} className="flex gap-3 rounded-2xl bg-brand-50 p-4"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-brand-600" aria-hidden />{o}</li>
                ))}
              </ul>
            </section>}
            {cause.beneficiaries && <section aria-labelledby="beneficiaries" className={`${card} flex gap-4`}>
              <Users className="size-8 shrink-0 text-brand-700" aria-hidden />
              <div>
                <h2 id="beneficiaries" className="text-xl font-semibold">Who benefits</h2>
                <p className="mt-1 text-muted">{cause.beneficiaries}</p>
              </div>
            </section>}
            <Gallery images={cause.gallery} />
          </div>
          <aside className="space-y-6 lg:sticky lg:top-28 lg:self-start" aria-label="Fundraising">
            <FundingPanel
              raised={cause.raised}
              target={cause.goal}
              title={cause.title}
              donateHref={`/donate?cause=${cause.slug}`}
              donateDisabledReason={done ? "This cause is complete. Thank you to everyone who contributed." : undefined}
            />
            <ShareButtons path={`/causes/${cause.slug}`} title={cause.title} />
          </aside>
        </div>

        {projects.length > 0 && (
          <section aria-labelledby="cause-projects" className="mt-16">
            <h2 id="cause-projects" className="text-3xl font-semibold">Projects under this cause</h2>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => (
                <li key={p.slug}><ProjectCard project={p} /></li>
              ))}
            </ul>
          </section>
        )}

        {related.length > 0 && (
          <section aria-labelledby="related-causes" className="mt-16">
            <div className="flex items-end justify-between gap-4">
              <h2 id="related-causes" className="text-3xl font-semibold">Related causes</h2>
              <Link href="/causes" className="text-sm font-semibold text-brand-700 hover:underline">All causes →</Link>
            </div>
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((c) => (
                <li key={c.slug}><CauseCard cause={c} /></li>
              ))}
            </ul>
          </section>
        )}
      </Container>
      {!done && (
        <div className="sticky bottom-0 z-30 border-t border-line bg-white/95 p-3 backdrop-blur lg:hidden">
          <Link href={`/donate?cause=${cause.slug}`} className="flex h-12 items-center justify-center rounded-full bg-brand-800 font-semibold text-white"><DonateBox className="mr-2" />Donate to this cause</Link>
        </div>
      )}
    </>
  );
}
