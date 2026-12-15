import Link from "next/link";
import { MapPin } from "lucide-react";
import { MediaImage } from "@/components/common/media-image";
import { RichText } from "@/components/common/rich-text";
import { statusMeta } from "@/components/home/project-card";
import { labelFor, causeCategories } from "@/config/categories";
import { cn, formatMoney, percentFunded } from "@/lib/utils";
import type { Project } from "@/types/content";

const badge = {
  "in-progress": "bg-gold-300 text-[#3a2a05]",
  completed: "bg-[#d9f2e3] text-[#06452a]",
  upcoming: "bg-white text-brand-950",
  "on-hold": "bg-slate-200 text-slate-700",
} as const;

/** Project card from the Editorial Showcase layout (used in the "All projects" grid). */
export function ShowcaseCard({ project }: { project: Project }) {
  const pct = percentFunded(project.raised, project.target);
  const status = statusMeta[project.status];
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.4rem] border border-[#eadfba] bg-white shadow-[0_12px_30px_-18px_rgba(3,40,26,.3)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_22px_40px_-18px_rgba(3,40,26,.4)]">
      <div className="relative h-44 overflow-hidden bg-[linear-gradient(145deg,#0f6b43,#03281a)]">
        {project.imageUrl ? (
          <MediaImage src={project.imageUrl} alt={project.title} sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 92vw" className="transition-transform duration-700 group-hover:scale-105" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <svg aria-hidden viewBox="0 0 120 120" width="96" height="96" fill="none" stroke="#e0c883" strokeWidth="1.4" opacity=".6">
              <path d="M20 110V60a40 40 0 0 1 80 0v50M36 110V64a24 24 0 0 1 48 0v46M60 6v14M52 13h16M8 110h104" />
            </svg>
          </div>
        )}
        <span className={cn("absolute left-3.5 top-3.5 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold shadow-card", badge[project.status])}>{status.label}</span>
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-5 sm:p-[22px]">
        <span className="text-[11px] font-bold uppercase tracking-[.14em] text-[#8a6a1e]">{labelFor(causeCategories, project.category)}</span>
        <h3 dir="auto" className="ed-serif text-[1.35rem] leading-tight text-brand-950">
          <Link href={`/projects/${project.slug}`} className="hover:text-brand-700"><RichText text={project.title} /></Link>
        </h3>
        <p className="flex items-center gap-1.5 text-[13px] text-muted"><MapPin className="size-3.5" aria-hidden /> {project.location}</p>
        <p dir="auto" className="line-clamp-3 text-sm leading-relaxed text-[#33463a]"><RichText text={project.description} /></p>
        <div className="mt-auto space-y-2 pt-1">
          <div className="h-1.5 overflow-hidden rounded-full bg-[rgba(120,140,125,.3)]" role="progressbar" aria-label={`${project.title} funding`} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
            <div className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-400" style={{ width: `${pct}%` }} />
          </div>
          <div className="flex justify-between text-[13px]">
            <strong>{formatMoney(project.raised)}</strong>
            <span className="text-muted">{pct}% of {formatMoney(project.target)}</span>
          </div>
        </div>
        <div className="flex gap-2.5 pt-1">
          <Link href={`/projects/${project.slug}`} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full border border-[#bfcfc4] text-sm font-semibold text-brand-800 transition hover:bg-brand-50">View details</Link>
          {project.status === "in-progress" && (
            <Link href={`/donate?project=${project.slug}`} className="inline-flex min-h-11 flex-1 items-center justify-center rounded-full bg-brand-700 text-sm font-semibold text-white transition hover:bg-brand-800">Donate</Link>
          )}
        </div>
      </div>
    </article>
  );
}
