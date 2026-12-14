import Link from "next/link";
import { ArrowRight, ArrowUpRight, Droplets, GraduationCap, HandHeart, Stethoscope, Wheat, type LucideIcon } from "lucide-react";
import { MediaImage } from "@/components/common/media-image";
import { Reveal } from "@/components/common/motion";
import { SectionHeading } from "@/components/home/section-heading";
import type { CauseCard } from "@/types/content";
import { RichText } from "@/components/common/rich-text";

const icons: Record<string, LucideIcon> = {
  education: GraduationCap,
  water: Droplets,
  healthcare: Stethoscope,
  food: Wheat,
};

export function CausesGrid({ causes }: { causes: CauseCard[] }) {
  return (
    <section aria-labelledby="causes-title">
      <SectionHeading
        id="causes-title"
        eyebrow="Our causes" title="Be a Part of Our Mission"
        subtitle="Together, we can create a more compassionate and equitable world."
        action={{ label: "Explore All Causes", href: "/causes" }}
      />
      <ul className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-4">
        {causes.map((c, i) => {
          const Icon = icons[c.category] ?? HandHeart;
          // Long appeal titles read "Main title: Supporting line". Show the main title on its own and the rest as a quieter line.
          const parts = c.title.split(/:\s+/);
          const main = parts[0] ?? c.title;
          const sub = parts.slice(1).join(": ");
          return (
            <li key={c.slug}>
              <Reveal delay={i * 0.08} className="h-full">
                <Link
                  href={`/causes/${c.slug}`}
                  className="group relative isolate flex h-full flex-col overflow-hidden rounded-3xl border border-gold-500/25 bg-brand-950 text-white shadow-card transition duration-300 hover:-translate-y-1 hover:border-gold-500/60 hover:shadow-lift"
                >
                  {/* Photo stays clean: no text on top of it */}
                  <span className="relative block aspect-[5/4] overflow-hidden bg-brand-900 sm:aspect-[4/3]">
                    <MediaImage src={c.imageUrl} alt={c.title} sizes="(min-width:1280px) 18vw, 45vw" quiet className="from-brand-800 via-brand-900 to-brand-950 transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
                    <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-brand-950/70 to-transparent" />
                    <span aria-hidden className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600" />
                    <span aria-hidden className="absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-full border border-white/30 bg-brand-950/40 text-white opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
                      <ArrowUpRight className="size-4" />
                    </span>
                  </span>

                  {/* Text sits on its own emerald panel under the photo */}
                  <span className="relative flex flex-1 flex-col px-3.5 pb-4 pt-7 sm:px-5 sm:pb-5 sm:pt-8">
                    <span aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-20" />
                    <span className="absolute -top-5 left-3.5 inline-flex size-10 items-center justify-center rounded-full bg-gold-500 text-brand-950 shadow-lift ring-4 ring-brand-950 sm:-top-6 sm:left-5 sm:size-12">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <h3 dir="auto" className="line-clamp-3 text-[0.95rem] font-semibold leading-snug sm:text-lg"><RichText text={main} /></h3>
                    {sub && <span dir="auto" className="mt-1 hidden text-xs font-semibold leading-snug text-gold-400 sm:line-clamp-2"><RichText text={sub} /></span>}
                    <span dir="auto" className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/65 sm:text-sm"><RichText text={c.description} /></span>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-3 text-xs font-semibold text-gold-400 sm:text-sm">
                      Learn more <ArrowRight className="size-3.5 transition-transform duration-300 group-hover:translate-x-1 sm:size-4" aria-hidden />
                    </span>
                  </span>
                </Link>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
