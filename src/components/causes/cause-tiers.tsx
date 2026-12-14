import Link from "next/link";
import type { ReactNode } from "react";
import { CategoryIcon } from "@/components/causes/category-icon";
import { DonateBox } from "@/components/common/donate-box";
import { MediaImage } from "@/components/common/media-image";
import { Reveal } from "@/components/common/motion";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { causeCategories, labelFor } from "@/config/categories";
import { cn, formatMoney, percentFunded } from "@/lib/utils";
import type { Cause } from "@/types/content";

/**
 * Priority-tier layout for the Causes page.
 * Each tier has its label column on the left and its content on the right:
 * Act now (emergency causes) → Core programmes → Ongoing appeals → Completed.
 */
export function Tier({ id, title, text, note, last, children }: { id: string; title: string; text: string; note?: string; last?: boolean; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={cn("grid scroll-mt-24 gap-6 py-12 lg:grid-cols-[14.5rem_minmax(0,1fr)] lg:gap-12 lg:py-14", !last && "border-b border-line")}>
      <div>
        <h2 id={`${id}-title`} className="text-2xl font-extrabold tracking-tight text-brand-900 sm:text-[1.75rem]">{title}</h2>
        <p className="mt-3 text-sm leading-relaxed text-muted">{text}</p>
        {note && <span className="mt-4 inline-block rounded-full bg-gold-100 px-3.5 py-1.5 text-[0.8rem] font-bold text-[#5f4a0f]">{note}</span>}
      </div>
      <Reveal>{children}</Reveal>
    </section>
  );
}

/** Pill links that jump to a tier. */
export function JumpNav({ items }: { items: { href: string; label: string; urgent?: boolean }[] }) {
  return (
    <nav aria-label="Jump to section" className="flex flex-wrap gap-2">
      {items.map((i) => (
        <a
          key={i.href}
          href={i.href}
          className={cn("inline-flex h-11 items-center rounded-full border border-brand-900 px-5 text-sm font-bold transition-colors", i.urgent ? "bg-brand-900 text-gold-400 gold-text hover:bg-brand-800" : "bg-white text-brand-900 hover:bg-brand-50")}
        >
          {i.label}
        </a>
      ))}
    </nav>
  );
}

function Funding({ cause, dark }: { cause: Cause; dark?: boolean }) {
  const pct = percentFunded(cause.raised, cause.goal);
  return (
    <div>
      <Progress value={pct} label={`${cause.title} funding`} className={dark ? "bg-white/25" : undefined} barClassName={dark ? "bg-none bg-gold-400" : undefined} />
      <p className={cn("mt-2.5 flex justify-between gap-3 text-sm", dark ? "text-white/80" : "text-muted")}>
        <span><b className={dark ? "text-white" : "text-ink"}>{formatMoney(cause.raised)}</b> raised</span>
        <span>{pct}% of {formatMoney(cause.goal)}</span>
      </p>
    </div>
  );
}

/** Tier 1: a full-width dark banner for an urgent cause. */
export function UrgentBanner({ cause }: { cause: Cause }) {
  return (
    <article className="grid overflow-hidden rounded-[1.75rem] bg-brand-950 text-white shadow-lift md:grid-cols-[1.1fr_1fr]">
      <div className="flex flex-col p-7 sm:p-10">
        <p className="inline-flex items-center gap-2 text-sm font-bold text-gold-400 gold-text">
          <CategoryIcon category={cause.category} className="size-4" />
          {labelFor(causeCategories, cause.category)}
        </p>
        <h3 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl">
          <Link href={`/causes/${cause.slug}`} className="hover:text-gold-400 hover:gold-text">{cause.title}</Link>
        </h3>
        <p className="mt-3.5 max-w-md text-base leading-relaxed text-white/80">{cause.summary}</p>
        <div className="mt-8 md:mt-auto md:pt-8">
          <Funding cause={cause} dark />
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="gold" size="lg">
              <Link href={`/donate?cause=${cause.slug}`}><DonateBox /> Donate Now</Link>
            </Button>
            <Button asChild variant="glass" size="lg">
              <Link href={`/causes/${cause.slug}`}>View Details</Link>
            </Button>
          </div>
        </div>
      </div>
      <div className="relative order-first min-h-60 md:order-none md:min-h-[24rem]">
        <MediaImage src={cause.imageUrl} alt={cause.imageAlt ?? cause.title} sizes="(min-width:768px) 30vw, 94vw" quiet className="from-brand-800 via-brand-900 to-brand-950" />
      </div>
    </article>
  );
}

/** Tier 2: image left, details right. */
export function CoreCard({ cause }: { cause: Cause }) {
  return (
    <article className="group grid h-full overflow-hidden rounded-3xl border border-line bg-white shadow-card transition duration-300 hover:border-gold-500/60 hover:shadow-lift sm:grid-cols-[42%_minmax(0,1fr)]">
      <div className="relative min-h-52 overflow-hidden sm:min-h-64">
        <MediaImage src={cause.imageUrl} alt={cause.imageAlt ?? cause.title} sizes="(min-width:1280px) 20vw, (min-width:640px) 30vw, 92vw" className="transition-transform duration-700 group-hover:scale-105" />
        {cause.featured && <Badge tone="upcoming" className="absolute left-3 top-3">Featured</Badge>}
      </div>
      <div className="flex flex-col p-5 sm:p-6">
        <p className="text-xs font-bold text-[#8a6d1f]">{labelFor(causeCategories, cause.category)}</p>
        <h3 className="mt-1.5 text-xl font-extrabold leading-snug text-brand-900">
          <Link href={`/causes/${cause.slug}`} className="hover:text-brand-700">{cause.title}</Link>
        </h3>
        <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted">{cause.summary}</p>
        <div className="mt-auto pt-5">
          <Funding cause={cause} />
          <div className="mt-4 flex flex-wrap gap-2">
            <Button asChild size="sm">
              <Link href={`/donate?cause=${cause.slug}`}><DonateBox /> Donate Now</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href={`/causes/${cause.slug}`}>View Details</Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

/** Tier 4: a slim row for finished work. */
export function CompletedRow({ cause }: { cause: Cause }) {
  return (
    <article className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-card sm:gap-5">
      <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-xl">
        <MediaImage src={cause.imageUrl} alt={cause.imageAlt ?? cause.title} sizes="8rem" quiet />
      </div>
      <div className="min-w-0 flex-1 basis-56">
        <h3 className="text-lg font-extrabold text-brand-900">
          <Link href={`/causes/${cause.slug}`} className="hover:text-brand-700">{cause.title}</Link>
        </h3>
        <p className="mt-1 line-clamp-2 text-sm text-muted">{cause.summary}</p>
      </div>
      <Badge tone="soft" className="whitespace-nowrap px-3.5 py-1.5 text-[0.8rem]">Completed · {formatMoney(cause.raised)} raised</Badge>
    </article>
  );
}
