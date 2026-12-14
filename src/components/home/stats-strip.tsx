import type { CSSProperties } from "react";
import { HeartHandshake, Home, Landmark, Users, type LucideIcon } from "lucide-react";
import { Container } from "@/components/common/container";
import { CountUp, Stagger, StaggerItem } from "@/components/common/motion";
import { cn } from "@/lib/utils";
import type { Stat } from "@/types/content";

const icons: Record<string, LucideIcon> = { people: HeartHandshake, beneficiaries: Users, projects: Landmark, communities: Home };

type Theme = { bg: string; glow: string; bar: string; icon: string };

/** One colour story per figure: deep base for contrast with white text, brighter glow and accent bar for life. */
const emerald: Theme = { bg: "from-[#03281a] via-[#0b6a3e] to-[#16a35e]", glow: "bg-[#5de0a0]/45", bar: "from-[#9af2c6] to-[#3fd18a]", icon: "text-[#c9f7df]" };
const themes: Record<string, Theme> = {
  people: { bg: "from-[#5c0f2a] via-[#8c1b45] to-[#c2395c]", glow: "bg-[#ff8fa8]/50", bar: "from-[#ffb3c4] to-[#ff7a9c]", icon: "text-[#ffd3dc]" },
  beneficiaries: emerald,
  projects: { bg: "from-[#4a3608] via-[#85620f] to-[#c08a1c]", glow: "bg-[#ffd86b]/50", bar: "from-[#ffe9a8] to-[#f0bd3c]", icon: "text-[#fff0c4]" },
  communities: { bg: "from-[#06304a] via-[#0b6384] to-[#1394b8]", glow: "bg-[#6fdcff]/45", bar: "from-[#a8ecff] to-[#4cc9ee]", icon: "text-[#d2f4ff]" },
};

/** Overlaps the hero's lower edge. Values are admin-managed; 0/unset renders an em dash, never an invented number. */
export function StatsStrip({ stats }: { stats: Stat[] }) {
  return (
    <Container className="relative z-10 -mt-24 sm:-mt-28">
      <Stagger className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5" gap={0.1}>
        {stats.map((s, i) => {
          const Icon = icons[s.key] ?? Users;
          const t = themes[s.key] ?? emerald;
          return (
            <StaggerItem key={s.key} className="h-full">
              <dl
                style={{ "--stat-delay": `${i * 0.9}s` } as CSSProperties}
                className={cn(
                  "stat-card group relative isolate flex h-full flex-col items-center overflow-hidden rounded-2xl bg-gradient-to-br px-3 py-5 text-center text-white shadow-[0_22px_40px_-22px_rgb(3_40_26/0.7)] ring-1 ring-gold-400/50 transition-transform duration-300 hover:-translate-y-1 sm:rounded-3xl sm:px-5 sm:py-8",
                  t.bg,
                )}
              >
                <span aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-25" />
                <span aria-hidden className={cn("animate-glow absolute -right-10 -top-12 -z-10 size-36 rounded-full blur-2xl sm:size-44", t.glow)} />
                <span aria-hidden className="absolute -bottom-14 -left-10 -z-10 size-32 rounded-full bg-white/10 blur-2xl" />

                <span className="relative mb-3 sm:mb-4">
                  <span aria-hidden className="stat-ping absolute inset-0 rounded-2xl ring-2 ring-white/40" />
                  <span className="stat-bob relative inline-flex size-10 items-center justify-center rounded-2xl bg-white/15 ring-1 ring-white/30 backdrop-blur sm:size-12">
                    <Icon className={cn("size-5 sm:size-6", t.icon)} aria-hidden />
                  </span>
                </span>

                <dt className="order-3 mt-1.5 text-[0.62rem] font-semibold uppercase leading-snug tracking-[0.12em] text-white/80 sm:mt-2 sm:text-xs sm:tracking-[0.16em]">{s.label}</dt>
                <dd className="order-2 font-serif text-2xl font-semibold leading-none tracking-tight sm:text-4xl xl:text-[2.6rem]">
                  {s.value > 0 ? <CountUp value={s.value} suffix={s.suffix} /> : "—"}
                </dd>
                <span aria-hidden className={cn("stat-bar order-4 mt-3 h-[3px] w-10 rounded-full bg-gradient-to-r sm:mt-4 sm:w-14", t.bar)} />
              </dl>
            </StaggerItem>
          );
        })}
      </Stagger>
    </Container>
  );
}
