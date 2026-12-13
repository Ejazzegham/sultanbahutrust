import Link from "next/link";
import { ArrowUpRight, Droplets, GraduationCap, HandHeart, Stethoscope, Wheat, type LucideIcon } from "lucide-react";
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
          return (
            <li key={c.slug}>
              <Reveal delay={i * 0.08} className="h-full">
                <Link href={`/causes/${c.slug}`} className="group relative isolate block aspect-[3/4] overflow-hidden rounded-3xl bg-brand-900 shadow-card transition-shadow duration-300 hover:shadow-lift">
                  <MediaImage src={c.imageUrl} alt={c.title} sizes="(min-width:1280px) 18vw, 45vw" quiet className="from-brand-800 via-brand-900 to-brand-950 transition-transform duration-700 ease-out group-hover:scale-[1.06]" />
                  <div aria-hidden className="bg-lattice absolute inset-0 opacity-40" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-950 via-brand-950/55 to-transparent" />
                  <span aria-hidden className="absolute right-3 top-3 inline-flex size-9 items-center justify-center rounded-full border border-white/30 bg-white/10 text-white opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
                    <ArrowUpRight className="size-4" />
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-5">
                    <span className="inline-flex size-10 items-center justify-center rounded-full bg-gold-500 text-brand-950">
                      <Icon className="size-5" aria-hidden />
                    </span>
                    <h3 dir="auto" className="mt-3 text-lg font-semibold leading-snug sm:text-xl"><RichText text={c.title} /></h3>
                    <p dir="auto" className="mt-1 line-clamp-2 text-xs text-white/75 sm:text-sm"><RichText text={c.description} /></p>
                  </div>
                </Link>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
