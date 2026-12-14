import Link from "next/link";
import { ArrowRight, Users } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import s from "./kalam-card.module.css";

/** Invitation under the animated calligraphy. Follows the section's Urdu / English switch. */
export function JoinVolunteerCard({ urdu, english }: { urdu: boolean; english: boolean }) {
  return (
    <aside aria-label="Join as a volunteer" className="relative overflow-hidden rounded-2xl border border-gold-500/60 bg-gradient-to-br from-brand-800 to-brand-950 px-5 py-5 text-center text-white shadow-lift">
      <span aria-hidden className="pointer-events-none absolute inset-1.5 rounded-xl border border-gold-500/25" />

      <div className="relative flex items-center justify-center gap-3">
        {/* eight-point star, the same motif used across the site */}
        <span aria-hidden className="relative grid size-11 shrink-0 place-items-center text-brand-950">
          <span className="absolute inset-1 rounded-[3px] bg-gold-500" />
          <span className="absolute inset-1 rotate-45 rounded-[3px] bg-gold-500" />
          <Users className="relative size-5" />
        </span>
        <div>
          {urdu && <p lang="ur" dir="rtl" className={cn(s.urdu, "text-2xl text-gold-400 gold-text")}>رضاکار بنیں</p>}
          {english && <h3 className="text-lg font-semibold leading-snug text-white">Become a volunteer</h3>}
        </div>
      </div>

      {english && <p className="relative mt-2 text-sm leading-relaxed text-white/75 lg:[@media(max-height:820px)]:hidden">Give your time and skills to serve the community.</p>}
      {urdu && !english && <p lang="ur" dir="rtl" className={cn(s.urdu, "relative mt-1 text-lg text-white/80")}>اپنا وقت اور ہنر خدمتِ خلق میں لگائیں۔</p>}

      <Link href="/volunteer#apply" className={cn(buttonVariants({ variant: "gold" }), "relative mt-4 w-full")}>
        {english ? "Join as a volunteer" : <span lang="ur" className={s.urdu}>شامل ہوں</span>}
        <ArrowRight aria-hidden className={cn(!english && "rotate-180")} />
      </Link>
    </aside>
  );
}
