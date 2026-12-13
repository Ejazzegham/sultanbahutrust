import { HeartHandshake, Home, Landmark, Users, type LucideIcon } from "lucide-react";
import { Container } from "@/components/common/container";
import { CountUp } from "@/components/common/motion";
import type { Stat } from "@/types/content";

const icons: Record<string, LucideIcon> = { people: HeartHandshake, beneficiaries: Users, projects: Landmark, communities: Home };

/** Overlaps the hero's lower edge. Values are admin-managed; 0/unset renders an em dash, never an invented number. */
export function StatsStrip({ stats }: { stats: Stat[] }) {
  return (
    <Container className="relative z-10 -mt-24 sm:-mt-28">
      <div className="rounded-[1.75rem] bg-gradient-to-b from-gold-400 via-gold-500/60 to-gold-500/10 p-px shadow-[0_30px_60px_-28px_rgb(3_40_26/0.55)]">
        <dl className="grid grid-cols-2 overflow-hidden rounded-[calc(1.75rem-1px)] bg-white lg:grid-cols-4">
          {stats.map((s, i) => {
            const Icon = icons[s.key] ?? Users;
            return (
              <div
                key={s.key}
                className={`group relative flex flex-col items-center px-4 py-8 text-center transition-colors hover:bg-brand-50/70 sm:py-10 ${i % 2 === 1 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line lg:border-t-0" : ""} ${i > 0 ? "lg:border-l lg:border-line" : ""}`}
              >
                <span className="mb-4 inline-flex size-11 items-center justify-center rounded-full bg-brand-50 text-brand-700 ring-1 ring-gold-500/40 transition group-hover:bg-brand-900 group-hover:text-gold-400">
                  <Icon className="size-5" aria-hidden />
                </span>
                <dd className="order-2 font-serif text-3xl font-semibold tracking-tight text-brand-900 sm:text-4xl xl:text-[2.7rem]">
                  {s.value > 0 ? <CountUp value={s.value} suffix={s.suffix} /> : "—"}
                </dd>
                <dt className="order-3 mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted sm:text-[0.7rem]">{s.label}</dt>
              </div>
            );
          })}
        </dl>
      </div>
    </Container>
  );
}
