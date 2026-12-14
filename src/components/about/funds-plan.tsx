"use client";

import { useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { CountUp } from "@/components/common/motion";
import { cn } from "@/lib/utils";

interface Slice { pct: number; label: string; text: string }

const COLORS = ["#e0c883", "#2fb577", "#bfe3cd"];
const R = 48;
const C = 2 * Math.PI * R;
const GAP = 1.8;
const EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Donut chart plus legend for how funds are split. The ring draws itself once when it scrolls into view,
 * the percentages count up, and hovering a row highlights its slice. Reduced-motion visitors get the final state at once.
 */
export function FundsPlan({ slices }: { slices: Slice[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const reduce = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const shown = Boolean(reduce) || inView;

  const arcs = slices.map((s, i) => ({
    ...s,
    color: COLORS[i % COLORS.length],
    start: slices.slice(0, i).reduce((n, x) => n + x.pct, 0),
  }));
  const current = active === null ? null : arcs[active];

  return (
    <div ref={ref} className="grid items-center gap-8 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-10">
      <div className="relative mx-auto size-52">
        <div aria-hidden className="animate-glow absolute -inset-6 -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(224_200_131/0.28),transparent_70%)] blur-lg" />
        <svg viewBox="0 0 120 120" aria-hidden className="size-full -rotate-90">
          <circle cx="60" cy="60" r={R} fill="none" stroke="rgb(255 255 255 / 0.08)" strokeWidth="11" />
          {arcs.map((a, i) => {
            const len = (a.pct / 100) * C - GAP;
            const full = `${len} ${C - len}`;
            return (
              <motion.circle
                key={a.label}
                cx="60"
                cy="60"
                r={R}
                fill="none"
                stroke={a.color}
                strokeDashoffset={-(a.start / 100) * C}
                initial={{ strokeDasharray: reduce ? full : `0 ${C}` }}
                animate={{
                  strokeDasharray: shown ? full : `0 ${C}`,
                  strokeWidth: active === i ? 13 : 11,
                  opacity: active !== null && active !== i ? 0.35 : 1,
                }}
                transition={{
                  strokeDasharray: { duration: 1.2, delay: 0.2 + i * 0.25, ease: EASE },
                  strokeWidth: { duration: 0.25 },
                  opacity: { duration: 0.25 },
                }}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="text-xs text-white/60">{current ? current.label : "Funds split"}</span>
          <span className="mt-1 text-4xl font-semibold tabular-nums text-gold-400 gold-text">{current ? `${current.pct}%` : "3 ways"}</span>
        </div>
      </div>

      <ul className="space-y-1.5" onMouseLeave={() => setActive(null)}>
        {arcs.map((a, i) => (
          <motion.li
            key={a.label}
            initial={reduce ? false : { opacity: 0, x: 16 }}
            animate={shown ? { opacity: 1, x: 0 } : undefined}
            transition={{ duration: 0.6, delay: 0.3 + i * 0.15, ease: EASE }}
            onMouseEnter={() => setActive(i)}
            className={cn(
              "flex items-center gap-4 rounded-2xl border border-transparent px-4 py-3 transition-colors duration-200",
              active === i && "border-white/10 bg-white/[0.06]",
            )}
          >
            <span aria-hidden className="size-3 shrink-0 rounded-full" style={{ background: a.color }} />
            <div className="min-w-0 flex-1">
              <p className="text-lg font-semibold text-white">{a.label}</p>
              <p className="text-sm text-white/65">{a.text}</p>
            </div>
            <p className="text-2xl font-semibold text-gold-400 gold-text">
              <CountUp value={a.pct} suffix="%" />
            </p>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}
