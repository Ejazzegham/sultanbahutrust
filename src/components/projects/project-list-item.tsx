import { DonateBox } from "@/components/common/donate-box";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { MediaImage } from "@/components/common/media-image";
import { statusMeta } from "@/components/home/project-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatMoney, percentFunded } from "@/lib/utils";
import type { Project } from "@/types/content";
import { RichText } from "@/components/common/rich-text";

/** Horizontal row used by the "list" view on /projects. */
export function ProjectListItem({ project }: { project: Project }) {
  const pct = percentFunded(project.raised, project.target);
  const meta = statusMeta[project.status];
  const canDonate = project.status === "in-progress";
  return (
    <article className="grid overflow-hidden rounded-3xl border border-line bg-white shadow-card transition duration-300 hover:border-gold-500/60 hover:shadow-lift sm:grid-cols-[14rem_minmax(0,1fr)] md:grid-cols-[18rem_minmax(0,1fr)]">
      <div className="relative aspect-[16/9] sm:aspect-auto sm:min-h-44">
        <MediaImage src={project.imageUrl} alt={project.title} sizes="(min-width:768px) 18rem, (min-width:640px) 14rem, 92vw" />
        <Badge tone={meta.tone} className="absolute left-3 top-3">{meta.label}</Badge>
      </div>
      <div className="flex flex-col gap-3 p-5">
        <div>
          <h3 dir="auto" className="text-xl font-semibold leading-snug">
            <Link href={`/projects/${project.slug}`} className="hover:text-brand-700"><RichText text={project.title} /></Link>
          </h3>
          <p className="mt-1 flex items-center gap-1 text-xs text-muted"><MapPin className="size-3.5" aria-hidden /> {project.location}</p>
          <p dir="auto" className="mt-2 text-sm text-muted"><RichText text={project.description} /></p>
        </div>
        <div className="mt-auto flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="min-w-0 flex-1 space-y-1.5 md:max-w-sm">
            <Progress value={pct} label={`${project.title} funding`} />
            <p className="text-sm"><span className="font-semibold">{formatMoney(project.raised)}</span> <span className="text-muted">/ {formatMoney(project.target)} · {pct}% funded</span></p>
          </div>
          <div className="flex gap-2">
            <Button asChild variant="outline" size="sm"><Link href={`/projects/${project.slug}`}>View Details</Link></Button>
            {canDonate && (
              <Button asChild size="sm"><Link href={`/donate?project=${project.slug}`}><DonateBox /> Donate</Link></Button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
