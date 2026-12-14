import Link from "next/link";
import { ArrowRight, Droplets, GraduationCap, Stethoscope, Wheat, type LucideIcon } from "lucide-react";
import { Reveal } from "@/components/common/motion";
import { Divider } from "@/components/about/ornaments";

const pillars: { Icon: LucideIcon; title: string; text: string }[] = [
  { Icon: GraduationCap, title: "Education & Empowerment", text: "Learning that opens doors for children and adults." },
  { Icon: Stethoscope, title: "Healthcare Support", text: "Care and medical help for families in need." },
  { Icon: Droplets, title: "Clean Water", text: "Safe drinking water for communities without it." },
  { Icon: Wheat, title: "Food & Nutrition", text: "Nourishing meals for people who go without." },
];

/** Shown while no causes have been published, so the page never has a hole where "what we do" belongs. */
export function Pillars() {
  return (
    <section aria-labelledby="pillars-title" className="relative isolate overflow-hidden rounded-[2rem] border border-gold-500/40 bg-brand-950 px-5 py-12 text-white shadow-lift sm:px-10 sm:py-14">
      <div aria-hidden className="bg-lattice mask-fade-radial absolute inset-0 -z-10 opacity-40" />
      <Reveal className="mx-auto max-w-xl text-center">
        <h2 id="pillars-title" className="text-3xl font-semibold leading-tight sm:text-4xl lg:text-[2.6rem]">Four ways we serve</h2>
        <Divider className="mt-5 justify-center" />
        <p className="mt-4 text-base text-white/70 sm:text-lg">Every donation is directed to one of these areas of need.</p>
      </Reveal>

      <Reveal>
        {/* the 1px gap over a gold background draws the dividing lines */}
        <ul className="mt-10 grid gap-px overflow-hidden rounded-2xl bg-gold-500/30 sm:grid-cols-2">
          {pillars.map(({ Icon, title, text }) => (
            <li key={title}>
              <Link href="/causes" className="group flex h-full flex-col items-center bg-brand-950 px-6 py-8 text-center transition-colors hover:bg-brand-900">
                <span className="inline-flex size-14 items-center justify-center rounded-full border border-gold-500/60 text-gold-400 gold-text transition-colors group-hover:bg-gold-500 group-hover:text-brand-950">
                  <Icon className="size-6" strokeWidth={1.5} aria-hidden />
                </span>
                <h3 className="mt-4 text-lg font-semibold">{title}</h3>
                <p className="mt-2 max-w-xs text-sm leading-relaxed text-white/65">{text}</p>
              </Link>
            </li>
          ))}
        </ul>
      </Reveal>

      <div className="mt-9 text-center">
        <Link href="/causes" className="inline-flex items-center gap-2 rounded-full bg-gold-500 px-6 py-3 text-sm font-semibold text-brand-950 transition-colors hover:bg-gold-400">
          Explore all causes <ArrowRight className="size-4" aria-hidden />
        </Link>
      </div>
    </section>
  );
}
