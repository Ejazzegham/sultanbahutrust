"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pause, Play } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { siteConfig } from "@/config/site";
import { cn } from "@/lib/utils";
import type { VolunteerAd, VolunteerAdTheme } from "@/config/volunteer-ads";

const INTERVAL = 15000; // ms between ads (15 seconds)

const theme: Record<VolunteerAdTheme, { card: string; shape: string; eyebrow: string; arabic: string; text: string; heading: string; body: string; foot: string; cta: string }> = {
  emerald: {
    card: "bg-gradient-to-b from-brand-800 to-brand-950",
    shape: "border-gold-400/30",
    eyebrow: "text-gold-400",
    arabic: "text-[#f1dc9c]",
    text: "text-white/80",
    heading: "text-white",
    body: "text-white/85",
    foot: "text-white/65",
    cta: buttonVariants({ variant: "gold", size: "lg" }),
  },
  cream: {
    card: "bg-gradient-to-b from-[#faf5e4] to-[#f1e6c2]",
    shape: "border-gold-600/35",
    eyebrow: "text-[#7a5f12]",
    arabic: "text-brand-900",
    text: "text-[#3d4d44]",
    heading: "text-brand-900",
    body: "text-[#3d4d44]",
    foot: "text-[#6a5a2a]",
    cta: buttonVariants({ variant: "primary", size: "lg" }),
  },
  night: {
    card: "bg-[radial-gradient(circle_at_50%_24%,rgb(224_200_131/0.24),transparent_55%),linear-gradient(180deg,#0b3b2a,#02140d)]",
    shape: "border-gold-400/30",
    eyebrow: "text-gold-400",
    arabic: "text-[#f1dc9c]",
    text: "text-white/80",
    heading: "text-white",
    body: "text-white/85",
    foot: "text-white/65",
    cta: buttonVariants({ variant: "gold", size: "lg" }),
  },
};

function AdCard({ ad }: { ad: VolunteerAd }) {
  const t = theme[ad.theme];
  return (
    <article className={cn("relative flex min-h-[33.75rem] flex-col items-center overflow-hidden rounded-3xl px-7 pb-6 pt-8 text-center shadow-lift", t.card)}>
      <span aria-hidden className={cn("pointer-events-none absolute -right-[4.4rem] -top-[4.4rem] size-48 border-[1.5px]", t.shape)} />
      <span aria-hidden className={cn("pointer-events-none absolute -right-[4.4rem] -top-[4.4rem] size-48 rotate-45 border-[1.5px]", t.shape)} />
      <span aria-hidden className={cn("pointer-events-none absolute inset-2.5 rounded-2xl border", t.shape)} />

      <p lang="ur" dir="rtl" className={cn("relative text-base", t.eyebrow)}>{ad.eyebrow}</p>
      {ad.arabic && <p lang="ar" dir="rtl" className={cn("relative mt-1.5 text-[1.9rem]", t.arabic)}>{ad.arabic}</p>}
      {ad.emblem && <p lang="ur" dir="rtl" className={cn("relative mt-1 text-6xl", t.arabic)}>{ad.emblem}</p>}
      <p lang="ur" dir="rtl" className={cn("relative mt-1 text-base", t.text)}>{ad.saying}</p>
      <h3 lang="ur" dir="rtl" className={cn("relative mt-2.5 text-[1.55rem] font-normal", t.heading)}>{ad.heading}</h3>
      <p lang="ur" dir="rtl" className={cn("relative mt-2 text-base", t.body)}>{ad.body}</p>

      <Link href={ad.href} lang="ur" className={cn("relative mt-auto whitespace-normal text-base font-normal", t.cta)}>{ad.cta}</Link>
      <p className={cn("relative mt-3 text-[0.65rem] tracking-wide", t.foot)}>Sultan Bahu Trust · Registered charity {siteConfig.charityNumber}</p>
    </article>
  );
}

/**
 * One ad at a time, changing by itself every 15 seconds. Pauses while the visitor hovers over it or has
 * focus inside it, and has a Pause button plus dots to jump to a particular ad.
 */
export function VolunteerAds({ ads }: { ads: VolunteerAd[] }) {
  const reduce = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const hover = useRef(false);
  const elapsed = useRef(0);
  const total = ads.length;

  useEffect(() => {
    if (total < 2 || !playing) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100); // a hidden tab must not skip ahead
      last = now;
      if (!hover.current) elapsed.current += dt;
      if (elapsed.current >= INTERVAL) {
        elapsed.current = 0;
        setIndex((i) => (i + 1) % total);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, total]);

  if (total === 0) return null;
  const ad = ads[index % total]!;
  const go = (i: number) => {
    elapsed.current = 0;
    setIndex(i);
  };

  return (
    <section
      aria-label="Featured"
      aria-roledescription="carousel"
      className="space-y-3"
      onMouseEnter={() => (hover.current = true)}
      onMouseLeave={() => (hover.current = false)}
      onFocus={() => (hover.current = true)}
      onBlur={() => (hover.current = false)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={ad.id}
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduce ? undefined : { opacity: 0, y: -14 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        >
          <AdCard ad={ad} />
        </motion.div>
      </AnimatePresence>

      {total > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setPlaying((p) => !p)}
            aria-label={playing ? "Pause automatic ad rotation" : "Resume automatic ad rotation"}
            className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-white text-brand-800 transition-colors hover:bg-brand-50"
          >
            {playing ? <Pause className="size-4" aria-hidden /> : <Play className="size-4" aria-hidden />}
          </button>
          <div className="flex items-center gap-1" role="group" aria-label="Choose an ad">
            {ads.map((a, i) => (
              <button
                key={a.id}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show ad ${i + 1} of ${total}`}
                aria-current={i === index % total}
                className="group inline-flex size-6 items-center justify-center"
              >
                <span className={cn("block h-2 rounded-full transition-all duration-300", i === index % total ? "w-6 bg-gold-500" : "w-2 bg-brand-800/25 group-hover:bg-brand-800/50")} />
              </button>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
