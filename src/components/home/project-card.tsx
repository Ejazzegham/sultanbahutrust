import { DonateBox } from "@/components/common/donate-box";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { MediaImage } from "@/components/common/media-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatMoney, percentFunded } from "@/lib/utils";
import type { ProjectCard as Project } from "@/types/content";
import { RichText } from "@/components/common/rich-text";

export const statusMeta = {
  "in-progress": { label: "In Progress", tone: "progress" },
  completed: { label: "Completed", tone: "completed" },
  upcoming: { label: "Upcoming", tone: "upcoming" },
  "on-hold": { label: "On Hold", tone: "hold" },
} as const;

export function ProjectCard({ project, featured = false }: { project: Project; featured?: boolean }) {
  const pct = percentFunded(project.raised, project.target);
  const meta = statusMeta[project.status];
  return (
    <article className={`group relative flex h-full overflow-hidden rounded-3xl border border-line bg-white shadow-card transition duration-300 hover:-translate-y-1.5 hover:border-gold-500/60 hover:shadow-lift ${featured ? "flex-col md:flex-row" : "flex-col"}`}>
      <div className={`relative overflow-hidden ${featured ? "aspect-[4/3] md:aspect-auto md:min-h-[22rem] md:w-[46%] md:shrink-0" : "aspect-[4/3]"}`}>
        <MediaImage src={project.imageUrl} alt={project.title} sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 90vw" className="transition-transform duration-700 group-hover:scale-105" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-950/90 via-brand-950/20 to-transparent" />
        <Badge tone={meta.tone} className="absolute left-4 top-4 px-3 py-1 shadow-lift">{meta.label}</Badge>
        <div className="absolute inset-x-5 bottom-4 text-white">
          <p className="flex items-center gap-1 text-xs text-gold-400"><MapPin className="size-3.5" aria-hidden /> {project.location}</p>
          <h3 dir="auto" className="mt-1 text-xl font-semibold leading-snug">
            <Link href={`/projects/${project.slug}`}><RichText text={project.title} /></Link>
          </h3>
        </div>
      </div>
      <div aria-hidden className={`bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600 ${featured ? "h-0.5 md:h-auto md:w-0.5 md:bg-gradient-to-b" : "h-0.5"}`} />
      <div className={`flex flex-1 flex-col gap-3 ${featured ? "p-6 sm:p-8" : "p-5"}`}>
        <p dir="auto" className={`text-sm leading-relaxed text-muted ${featured ? "line-clamp-4 sm:text-base" : "line-clamp-2"}`}><RichText text={project.description} /></p>
        <div className="mt-auto space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-serif text-xl font-semibold text-brand-900">{formatMoney(project.raised)}</p>
            <p className="text-sm font-semibold text-gold-600">{pct}%</p>
          </div>
          <Progress value={pct} label={`${project.title} funding`} />
          <p className="text-xs text-muted">Goal {formatMoney(project.target)}</p>
          <div className="flex gap-2 pt-1">
            <Button asChild variant="outline" size="sm" className="flex-1">
              <Link href={`/projects/${project.slug}`}>View details</Link>
            </Button>
            {project.status === "in-progress" && (
              <Button asChild size="sm" className="flex-1">
                <Link href={`/donate?project=${project.slug}`}><DonateBox /> Donate</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
