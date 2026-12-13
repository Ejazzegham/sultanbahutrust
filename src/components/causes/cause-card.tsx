import { DonateBox } from "@/components/common/donate-box";
import Link from "next/link";
import { MediaImage } from "@/components/common/media-image";
import { CategoryIcon } from "@/components/causes/category-icon";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { causeCategories, labelFor } from "@/config/categories";
import { formatMoney, percentFunded } from "@/lib/utils";
import type { Cause } from "@/types/content";
import { RichText } from "@/components/common/rich-text";

export function CauseCard({ cause }: { cause: Cause }) {
  const pct = percentFunded(cause.raised, cause.goal);
  const done = cause.status === "completed";
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-white shadow-card transition duration-300 hover:-translate-y-1.5 hover:border-gold-500/60 hover:shadow-lift">
      <div className="relative aspect-[4/3] overflow-hidden">
        <MediaImage src={cause.imageUrl} alt={cause.imageAlt ?? cause.title} sizes="(min-width:1024px) 30vw, (min-width:640px) 45vw, 92vw" className="transition-transform duration-700 group-hover:scale-105" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-950/60 to-transparent" />
        <div aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600" />
        <div className="absolute left-3 top-3 flex gap-2">
          {cause.featured && <Badge tone="upcoming">Featured</Badge>}
          {done && <Badge tone="completed">Completed</Badge>}
        </div>
      </div>
      <div className="relative flex flex-1 flex-col gap-3 px-5 pb-5 pt-8">
        <span className="absolute -top-6 left-5 inline-flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-400 to-gold-600 text-brand-950 shadow-lift ring-4 ring-white">
          <CategoryIcon category={cause.category} className="size-5" />
        </span>
        <div>
          <p className="text-xs font-semibold text-gold-600">{labelFor(causeCategories, cause.category)}</p>
          <h3 dir="auto" className="mt-1 text-xl font-semibold leading-snug">
            <Link href={`/causes/${cause.slug}`} className="hover:text-brand-700"><RichText text={cause.title} /></Link>
          </h3>
          <p dir="auto" className="mt-2 line-clamp-3 text-sm text-muted"><RichText text={cause.summary} /></p>
        </div>
        <div className="mt-auto space-y-2">
          <Progress value={pct} label={`${cause.title} funding`} />
          <p className="flex justify-between text-sm">
            <span className="font-semibold">{formatMoney(cause.raised)} <span className="font-normal text-muted">raised</span></span>
            <span className="text-muted">{pct}% of {formatMoney(cause.goal)}</span>
          </p>
          <div className="grid grid-cols-2 gap-2 pt-1">
            <Button asChild variant="outline" size="sm">
              <Link href={`/causes/${cause.slug}`}>View Details</Link>
            </Button>
            {done ? (
              <Button size="sm" variant="ghost" disabled>Completed</Button>
            ) : (
              <Button asChild size="sm">
                <Link href={`/donate?cause=${cause.slug}`}><DonateBox /> Donate Now</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
