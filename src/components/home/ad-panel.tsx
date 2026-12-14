"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, HandHeart, ImageIcon, Megaphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SidebarAd } from "@/types/content";

const DEFAULT_VISIBLE = 3; // ads on screen at once
const GAP = 24; // px between ads (matches gap-6)
const SHAPE = 1.22; // preferred ad height as a multiple of its width (used when there are fewer ads than slots)
const MIN_SLOT = 300; // px; below this height an ad would lose its title and button
const INTERVAL = 10000; // ms between sets of ads (10 seconds)
const EASE = [0.22, 1, 0.36, 1] as const;

const detailsHref = (ad: SidebarAd) => ad.href ?? `/projects/${ad.projectSlug}`;
const donateHref = (ad: SidebarAd) => (ad.href ? `/donate?appeal=${ad.href.split("/").pop()}` : `/donate?project=${ad.projectSlug}`);

/** One ad: its picture (the whole picture is always visible, with a blurred copy filling any spare room) and a Donate button. */
function AdCard({ ad, k, reduce, priority }: { ad: SidebarAd; k: number; reduce: boolean | null; priority: boolean }) {
  return (
    <article className="group/card relative flex size-full min-h-0 flex-col overflow-hidden rounded-2xl bg-brand-900 ring-1 ring-white/10 transition-shadow duration-300 hover:ring-gold-500/70">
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
          <>
            <Image src={ad.imageUrl} alt="" aria-hidden fill sizes="12rem" className="scale-125 object-cover opacity-60 blur-2xl" />
            <Image src={ad.imageUrl} alt={ad.imageAlt ?? ad.title} fill sizes="(min-width:1536px) 40rem, 36rem" priority={priority} className="object-contain transition-transform duration-700 ease-out group-hover/card:scale-105" />
          </>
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
    </article>
  );
}

type Shown = { ad: SidebarAd; key: string };

/**
 * One place in the stack. When the set of ads changes, the new ad jumps up from the bottom edge of its own place,
 * bounces past the top and settles, over the ad that was there before. `delay` staggers the places one after another.
 */
function JumpSlot({ now, before, k, delay, reduce }: { now: Shown; before: Shown | null; k: number; delay: number; reduce: boolean | null }) {
  return (
    <div className="relative min-h-0 overflow-hidden rounded-2xl">
      {before && !reduce && (
        <div key={before.key} aria-hidden inert className="absolute inset-0">
          <AdCard ad={before.ad} k={k} reduce={reduce} priority={false} />
        </div>
      )}
      <motion.div
        key={now.key}
        className="absolute inset-0"
        initial={before ? (reduce ? { opacity: 0 } : { y: "104%" }) : false}
        animate={reduce ? { opacity: 1 } : { y: ["104%", "-5%", "0%", "-2%", "0%", "-0.6%", "0%"] }}
        transition={
          reduce
            ? { duration: 0.4 }
            : { duration: 1.3, delay, times: [0, 0.38, 0.55, 0.68, 0.8, 0.9, 1], ease: ["easeOut", "easeIn", "easeOut", "easeIn", "easeOut", "easeIn"] }
        }
      >
        <AdCard ad={now.ad} k={k} reduce={reduce} priority={k === 0} />
      </motion.div>
    </div>
  );
}

/**
 * Premium live-ad column. Shows 3 ads at a time. With `fill` (the desktop rail) the 3 ads share the full length of
 * the rail between them, so they cover it. Every 10 seconds the next 3 ads jump in from the bottom, one place after
 * another, and it wraps round to the first ad again. With 3 ads or fewer nothing moves. Pauses on hover/focus.
 * The arrows step to the previous / next 3. No funding figures are shown.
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
      let count = Math.min(total, visibleCount);
      // panel padding and border, the header, and the space under it
      let room = el.clientHeight - 26 - header.current.offsetHeight - 16;
      if (total > count) room -= 28 + 16; // leave space for the previous / next controls
      count = Math.max(1, Math.min(count, Math.floor((room + GAP) / (MIN_SLOT + GAP))));
      const share = (room - (count - 1) * GAP) / count;
      // a full set of ads covers the whole rail; a short list keeps a sensible shape and leaves the rest to the donate card
      const slot = Math.floor(total >= visibleCount ? share : Math.min(share, ideal * 1.25));
      const spare = room - count * slot - (count - 1) * GAP;
      setFit((f) => (f && f.count === count && f.slot === slot && f.spare === spare ? f : { count, slot, spare }));
    };
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [fill, total, visibleCount]);
  const [{ start, before }, setPage] = useState<{ start: number; before: number | null }>({ start: 0, before: null });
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
        setPage((p) => ({ start: p.start + shown, before: p.start }));
      }
      if (bar.current) bar.current.style.width = `${(elapsed.current / INTERVAL) * 100}%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [many, reduce, shown]);

  // step = +1 for the next set of ads, -1 for the previous set
  const go = (step: number) => {
    elapsed.current = 0;
    setPage((p) => ({ start: p.start + step * shown, before: p.start }));
  };

  // `start` is the position in the list of the first ad on screen; it keeps counting up and wraps round the list.
  // The key includes it, so an ad that comes back round is a new card and jumps in again.
  const pick = (from: number, k: number): Shown => {
    const j = from + k;
    const ad = ads[((j % total) + total) % total]!;
    return { ad, key: `${ad.id}@${from}` };
  };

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
        <Megaphone className="size-5 text-gold-400 gold-text" aria-hidden />
        <h2 className="font-serif text-lg font-semibold uppercase tracking-wide">Current Projects</h2>
        <span className="ml-auto inline-flex items-center gap-1.5 text-[0.65rem] font-semibold uppercase tracking-wider text-gold-400 gold-text">
          <span aria-hidden className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-gold-400 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-gold-400" />
          </span>
          Live
        </span>
      </div>

      {/* The stack: equal-height places, filled top to bottom */}
      <div
        className="relative grid gap-6 [--slot:25rem]"
        style={{
          gridAutoRows: fit ? `${fit.slot}px` : "var(--slot)",
          height: fit ? shown * fit.slot + (shown - 1) * GAP : `calc(${shown} * var(--slot) + ${shown - 1} * ${GAP}px)`,
        }}
      >
        {Array.from({ length: shown }, (_, k) => (
          <JumpSlot key={k} now={pick(start, k)} before={before === null ? null : pick(before, k)} k={k} delay={k * 0.22} reduce={reduce} />
        ))}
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
