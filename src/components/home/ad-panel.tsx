"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, HandHeart, ImageIcon, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SidebarAd } from "@/types/content";

const DEFAULT_VISIBLE = 3; // ads on screen at once when a caller does not say (the desktop rail passes 5)
const GAP = 24; // px between ads (matches gap-6)
const SHAPE = 1.22; // preferred ad height as a multiple of its width
const INTERVAL = 20000; // ms between slides (20 seconds)
const EASE = [0.22, 1, 0.36, 1] as const;

const detailsHref = (ad: SidebarAd) => ad.href ?? `/projects/${ad.projectSlug}`;
const donateHref = (ad: SidebarAd) => (ad.href ? `/donate?appeal=${ad.href.split("/").pop()}` : `/donate?project=${ad.projectSlug}`);

/**
 * Premium live-ad column: tall ads stacked vertically, each photo filling its card. With `fill` (the desktop
 * rail) it works out how many ads the full length of the rail can take and sizes them to cover it exactly.
 * Otherwise it shows `visible` ads.
 * When there are more ads than fit, a new ad slides in every 20 seconds: the top ad flips away, the
 * others move up one place and the next ad in the list flips in at the bottom (it wraps round to the
 * first ad again). With `visible` ads or fewer nothing moves. Pauses on hover/focus. No funding figures.
 */
export function AdPanel({ ads, className, fill = false, rest, visible: visibleCount = DEFAULT_VISIBLE }: { ads: SidebarAd[]; className?: string; fill?: boolean; rest?: React.ReactNode; visible?: number }) {
  const reduce = useReducedMotion();
  const total = ads.length;
  const root = useRef<HTMLDivElement>(null);
  const header = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState<{ count: number; slot: number; spare: number } | null>(null);
  const shown = Math.min(fit?.count ?? visibleCount, total);
  const many = total > shown; // only rotates when there are more ads than fit

  // The rail's height comes from the page content beside it, so measure it and share it out between the ads.
  useEffect(() => {
    const el = root.current;
    if (!fill || !el) return;
    const measure = () => {
      if (!el.clientHeight || !header.current) return; // hidden below the lg breakpoint
      const ideal = (el.clientWidth - 24) * SHAPE;
      // panel padding and border, the header, and the space under it
      let room = el.clientHeight - 26 - header.current.offsetHeight - 16;
      const fits = () => Math.max(1, Math.floor((room + GAP) / (ideal + GAP)));
      if (fits() < total) room -= 28 + 16; // leave space for the previous / next controls
      const count = Math.min(total, fits());
      const slot = Math.floor(Math.min((room - (count - 1) * GAP) / count, ideal * 1.25));
      const spare = room - count * slot - (count - 1) * GAP;
      setFit((f) => (f && f.count === count && f.slot === slot && f.spare === spare ? f : { count, slot, spare }));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [fill, total]);
  const [start, setStart] = useState(0);
  const paused = useRef(false);
  const elapsed = useRef(0);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!many || reduce) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100); // a hidden tab must not skip ahead
      last = now;
      if (!paused.current) elapsed.current += dt;
      if (elapsed.current >= INTERVAL) {
        elapsed.current = 0;
        setStart((s) => s + 1);
      }
      if (bar.current) bar.current.style.width = `${(elapsed.current / INTERVAL) * 100}%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [many, reduce, total]);

  const go = (step: number) => {
    elapsed.current = 0;
    setStart((s) => s + step);
  };

  // `start` counts every step ever taken. An ad's key includes how many laps it has done, so an ad
  // that wraps from the top to the bottom is a "new" card there and gets the flip-in animation.
  const visible = Array.from({ length: shown }, (_, k) => {
    const j = start + k;
    return { ad: ads[((j % total) + total) % total]!, key: `${ads[((j % total) + total) % total]!.id}-${Math.floor(j / total)}` };
  });

  return (
    <motion.div
      ref={root}
      initial={reduce ? false : { opacity: 0, x: 36 }}
      animate={reduce ? undefined : { opacity: 1, x: 0, boxShadow: ["0 10px 30px -12px rgba(8,40,25,.45), 0 0 0 0 rgba(200,166,75,0)", "0 10px 30px -12px rgba(8,40,25,.45), 0 0 28px 2px rgba(200,166,75,.28)", "0 10px 30px -12px rgba(8,40,25,.45), 0 0 0 0 rgba(200,166,75,0)"] }}
      transition={{ opacity: { duration: 0.8, ease: EASE }, x: { duration: 0.8, ease: EASE }, boxShadow: { duration: 4.5, repeat: Infinity, ease: "easeInOut" } }}
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
      className={cn("relative isolate flex flex-col gap-4 overflow-hidden rounded-3xl border border-gold-500/40 bg-brand-950 p-3 text-white", fill && "h-full", className)}
    >
      <div aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-30" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-[radial-gradient(18rem_8rem_at_50%_0%,rgb(200_166_75/0.22),transparent_70%)]" />

      {/* Header */}
      <div ref={header} className="flex items-center gap-2 border-b border-gold-500/25 px-1 pb-3 pt-1">
        <Megaphone className="size-5 text-gold-400" aria-hidden />
        <h2 className="font-serif text-lg font-semibold uppercase tracking-wide">Current Projects</h2>
        <span className="ml-auto inline-flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-wider text-gold-400">
          <span aria-hidden className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-gold-400" />
          </span>
          Live
        </span>
      </div>

      {/* The stack: equal-height rows, so a slide is a pure upward move */}
      <div
        className="relative grid gap-6 [--slot:25rem] [perspective:1400px]"
        style={{
          gridAutoRows: fit ? `${fit.slot}px` : "var(--slot)",
          height: fit ? shown * fit.slot + (shown - 1) * GAP : `calc(${shown} * var(--slot) + ${shown - 1} * ${GAP}px)`,
        }}
      >
        <AnimatePresence initial mode="popLayout">
          {visible.map(({ ad, key }, k) => (
            <motion.article
              key={key}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: 70, rotateX: -70, scale: 0.96, transformOrigin: "50% 100%" }}
              animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: -50, rotateX: 70, scale: 0.96, transformOrigin: "50% 0%" }}
              transition={{ opacity: { duration: 0.7 }, y: { duration: 1, ease: EASE }, rotateX: { duration: 1, ease: EASE }, scale: { duration: 1, ease: EASE }, layout: { type: "spring", stiffness: 120, damping: 24 } }}
              className="group/card relative flex min-h-0 flex-col overflow-hidden rounded-2xl bg-brand-900 ring-1 ring-white/10 transition-shadow duration-300 hover:ring-gold-500/70 hover:shadow-[0_0_24px_-4px_rgb(200_166_75/0.45)]"
            >
              {!reduce && (
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/4 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                  initial={{ x: "-150%" }}
                  animate={{ x: "520%" }}
                  transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 7 + (k % 5) * 2.5 }}
                />
              )}
              <Link href={detailsHref(ad)} aria-label={`${ad.title}: view details`} className="relative block min-h-0 flex-1 overflow-hidden">
                {ad.imageUrl ? (
                  <Image src={ad.imageUrl} alt={ad.imageAlt ?? ad.title} fill sizes="(min-width:1536px) 40rem, 36rem" priority={k === 0} className="object-cover transition-transform duration-700 ease-out group-hover/card:scale-105" />
                ) : (
                  <span className="flex size-full items-center justify-center bg-gradient-to-br from-brand-800 to-brand-950 text-gold-400/50">
                    <ImageIcon className="size-12" aria-hidden />
                  </span>
                )}
              </Link>

              <div className="border-t-2 border-gold-500/60 bg-brand-950 p-4 text-center">
                <h3 dir="auto" className="line-clamp-2 font-serif text-lg font-semibold leading-snug">{ad.title}</h3>
                <Button asChild variant="gold" className="relative mt-3 w-full overflow-hidden">
                  <Link href={donateHref(ad)}>
                    <span aria-hidden className="absolute inset-y-0 left-0 w-1/3 -translate-x-[150%] -skew-x-12 bg-white/50 blur-sm transition-transform duration-700 group-hover/card:translate-x-[400%]" />
                    <HandHeart aria-hidden /> Donate
                  </Link>
                </Button>
              </div>
            </motion.article>
          ))}
        </AnimatePresence>
      </div>

      {many && (
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => go(-1)} aria-label="Previous projects" className="inline-flex size-7 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-gold-500 hover:text-brand-950">
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <span aria-hidden className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
            <span ref={bar} className="block h-full w-0 rounded-full bg-gold-400" />
          </span>
          <button type="button" onClick={() => go(1)} aria-label="Next projects" className="inline-flex size-7 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-gold-500 hover:text-brand-950">
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      )}

      {/* the remaining length of the rail: a panel that follows the visitor down the page */}
      {rest && (!fit || fit.spare >= 320) && <div className="relative min-h-0 flex-1">{rest}</div>}
    </motion.div>
  );
}
