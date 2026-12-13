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
const INTERVAL = 20000; // ms between slides (20 seconds)
const EASE = [0.22, 1, 0.36, 1] as const;

const detailsHref = (ad: SidebarAd) => ad.href ?? `/projects/${ad.projectSlug}`;
const donateHref = (ad: SidebarAd) => (ad.href ? `/donate?appeal=${ad.href.split("/").pop()}` : `/donate?project=${ad.projectSlug}`);

/**
 * Premium live-ad column. Shows up to `visible` tall ads stacked vertically (5 on the desktop rail),
 * each with its full image. The column is as long as its ads and scrolls with the page.
 * When there are more ads than fit, a new ad slides in every 20 seconds: the top ad flips away, the
 * others move up one place and the next ad in the list flips in at the bottom (it wraps round to the
 * first ad again). With `visible` ads or fewer nothing moves. Pauses on hover/focus. No funding figures.
 */
export function AdPanel({ ads, className, fill = false, rest, visible: visibleCount = DEFAULT_VISIBLE }: { ads: SidebarAd[]; className?: string; fill?: boolean; rest?: React.ReactNode; visible?: number }) {
  const reduce = useReducedMotion();
  const total = ads.length;
  const many = total > visibleCount; // only rotates when there are more ads than fit on screen
  const compact = visibleCount > 3; // 4+ ads stacked: slightly shorter slots so the rail stays in proportion with the page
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
  const visible = Array.from({ length: Math.min(visibleCount, total) }, (_, k) => {
    const j = start + k;
    return { ad: ads[((j % total) + total) % total]!, key: `${ads[((j % total) + total) % total]!.id}-${Math.floor(j / total)}` };
  });

  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, x: 36 }}
      animate={reduce ? undefined : { opacity: 1, x: 0, boxShadow: ["0 10px 30px -12px rgba(8,40,25,.45), 0 0 0 0 rgba(200,166,75,0)", "0 10px 30px -12px rgba(8,40,25,.45), 0 0 28px 2px rgba(200,166,75,.28)", "0 10px 30px -12px rgba(8,40,25,.45), 0 0 0 0 rgba(200,166,75,0)"] }}
      transition={{ opacity: { duration: 0.8, ease: EASE }, x: { duration: 0.8, ease: EASE }, boxShadow: { duration: 4.5, repeat: Infinity, ease: "easeInOut" } }}
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
      className={cn("relative isolate flex flex-col gap-3 overflow-hidden rounded-3xl border border-gold-500/40 bg-brand-950 p-4 text-white", fill && "h-full", className)}
    >
      <div aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-30" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-40 bg-[radial-gradient(18rem_8rem_at_50%_0%,rgb(200_166_75/0.22),transparent_70%)]" />

      {/* Header */}
      <div className="flex items-center gap-2 border-b border-gold-500/25 pb-3">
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
      <div className={cn("relative grid gap-3 [perspective:1400px]", compact ? "[--slot:22rem] lg:[--slot:23rem] xl:[--slot:26rem]" : "[--slot:26rem] lg:[--slot:27rem] xl:[--slot:31rem]")} style={{ gridAutoRows: "var(--slot)", height: `calc(${visible.length} * var(--slot) + ${visible.length - 1} * 0.75rem)` }}>
        <AnimatePresence initial mode="popLayout">
          {visible.map(({ ad, key }, k) => (
            <motion.article
              key={key}
              layout={!reduce}
              initial={reduce ? false : { opacity: 0, y: 70, rotateX: -70, scale: 0.96, transformOrigin: "50% 100%" }}
              animate={{ opacity: 1, y: 0, rotateX: 0, scale: 1 }}
              exit={reduce ? undefined : { opacity: 0, y: -50, rotateX: 70, scale: 0.96, transformOrigin: "50% 0%" }}
              transition={{ opacity: { duration: 0.7 }, y: { duration: 1, ease: EASE }, rotateX: { duration: 1, ease: EASE }, scale: { duration: 1, ease: EASE }, layout: { type: "spring", stiffness: 120, damping: 24 } }}
              className="group/card relative overflow-hidden rounded-2xl bg-brand-900 ring-1 ring-white/10 transition-shadow duration-300 hover:ring-gold-500/70 hover:shadow-[0_0_24px_-4px_rgb(200_166_75/0.45)]"
            >
              {!reduce && (
                <motion.span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/4 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                  initial={{ x: "-150%" }}
                  animate={{ x: "520%" }}
                  transition={{ duration: 1.6, ease: "easeInOut", repeat: Infinity, repeatDelay: 7 + k * 2.5 }}
                />
              )}
              {ad.imageUrl ? (
                <>
                  {/* soft blurred copy fills the space around the full image */}
                  <Image src={ad.imageUrl} alt="" aria-hidden fill sizes="48px" className="scale-125 object-cover opacity-70 blur-2xl" />
                  <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-950/70 via-transparent to-brand-950/10" />
                  <Link href={detailsHref(ad)} aria-label={`${ad.title}: view details`} className="absolute inset-x-2 bottom-[3.9rem] top-2">
                    <Image src={ad.imageUrl} alt={ad.imageAlt ?? ad.title} fill sizes="(min-width:1536px) 24rem, 22rem" priority={k === 0} className="object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.35)] transition-transform duration-500 ease-out group-hover/card:scale-[1.04]" />
                  </Link>
                </>
              ) : (
                <Link href={detailsHref(ad)} aria-label={`${ad.title}: view details`} className="absolute inset-x-0 top-0 bottom-[3.5rem] flex items-center justify-center bg-gradient-to-br from-brand-800 to-brand-950 text-gold-400/50">
                  <ImageIcon className="size-10" aria-hidden />
                </Link>
              )}

              <div className="absolute inset-x-0 bottom-0 flex h-[3.5rem] items-center gap-3 bg-brand-950/85 px-3 backdrop-blur">
                <h3 className="line-clamp-2 min-w-0 flex-1 font-serif text-sm font-semibold leading-snug">{ad.title}</h3>
                <Button asChild variant="gold" size="sm" className="relative shrink-0 overflow-hidden">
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
      {rest && <div className="relative min-h-0 flex-1">{rest}</div>}
    </motion.div>
  );
}
