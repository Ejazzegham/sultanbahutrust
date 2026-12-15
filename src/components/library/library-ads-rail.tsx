"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, BookMarked, ChevronLeft, ChevronRight } from "lucide-react";
import { LibraryAdCard } from "@/components/library/library-ad-card";
import type { LibraryAd } from "@/types/content";

const SLOT_H = 660; // px, the height of every banner
const GAP = 24; // px between banners
const INTERVAL = 10000; // ms before the next set of banners jumps in

type Shown = { ad: LibraryAd; key: string };

function RailHeader() {
  return (
    <div className="relative isolate flex items-center gap-2 overflow-hidden rounded-2xl border border-gold-500/40 bg-brand-950 px-4 py-3 text-white">
      <div aria-hidden className="bg-lattice absolute inset-0 -z-10 opacity-30" />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-16 bg-[radial-gradient(14rem_4rem_at_50%_0%,rgb(200_166_75/0.25),transparent_70%)]" />
      <BookMarked className="size-5 text-gold-400" aria-hidden />
      <h2 className="font-serif text-base font-semibold uppercase tracking-wide">From our Library</h2>
      <Link href="/library" className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-gold-300 transition-colors hover:text-white">
        Browse all <ArrowRight className="size-3.5" aria-hidden />
      </Link>
    </div>
  );
}

/**
 * One place in the stack. When the set changes, the new banner jumps up from the bottom edge of its own place,
 * bounces past the top and settles over the banner that was there before. `delay` staggers the places one after another.
 */
function JumpSlot({ now, before, k, delay, reduce }: { now: Shown; before: Shown | null; k: number; delay: number; reduce: boolean | null }) {
  return (
    <div className="relative shrink-0 overflow-hidden rounded-2xl" style={{ height: SLOT_H }}>
      {before && !reduce && (
        <div key={before.key} aria-hidden inert className="absolute inset-0">
          <LibraryAdCard ad={before.ad} sizes="400px" shimmer={0} />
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
        <LibraryAdCard ad={now.ad} sizes="400px" priority={k === 0} shimmer={7 + (k % 4) * 2.5} />
      </motion.div>
    </div>
  );
}

/**
 * Right-hand column of a project page, under the donation box. Computers: banners 400 px wide and 660 px tall,
 * as many as fit in the free length of the column. If there are more ads than fit, the next set jumps in every
 * 10 seconds (it pauses on hover), and the arrows step through the sets.
 * Phones and tablets: the same banners as a swipeable row.
 */
export function LibraryAdsRail({ ads }: { ads: LibraryAd[] }) {
  const reduce = useReducedMotion();
  const total = ads.length;
  const area = useRef<HTMLDivElement>(null);
  const [fit, setFit] = useState(1);
  const shown = Math.min(fit, total);
  const many = total > shown;

  // The column's length comes from the page content beside it, so measure the free room and fit whole banners into it.
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const measure = () => {
      if (!el.clientHeight) return; // hidden below the lg breakpoint
      const count = Math.max(1, Math.floor((el.clientHeight + GAP) / (SLOT_H + GAP)));
      setFit((n) => (n === count ? n : count));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [total]);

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

  // step = +1 for the next set, -1 for the previous set
  const go = (step: number) => {
    elapsed.current = 0;
    setPage((p) => ({ start: p.start + step * shown, before: p.start }));
  };

  // `start` keeps counting up and wraps round the list. The key includes it, so a banner that comes back round jumps in again.
  const pick = (from: number, k: number): Shown => {
    const ad = ads[(((from + k) % total) + total) % total]!;
    return { ad, key: `${ad.id}@${from}` };
  };

  if (total === 0) return null;

  return (
    <section aria-label="From our library" className="lg:flex lg:min-h-0 lg:flex-1 lg:flex-col lg:gap-4">
      {/* Computers: the full-length column */}
      <div
        className="hidden min-h-0 flex-1 flex-col gap-4 lg:flex"
        onMouseEnter={() => (paused.current = true)}
        onMouseLeave={() => (paused.current = false)}
        onFocus={() => (paused.current = true)}
        onBlur={() => (paused.current = false)}
      >
        <RailHeader />
        <div ref={area} className="relative min-h-[660px] flex-1">
          <div className="absolute inset-0 flex flex-col gap-6 overflow-hidden">
            {Array.from({ length: shown }, (_, k) => (
              <JumpSlot key={k} now={pick(start, k)} before={before === null ? null : pick(before, k)} k={k} delay={k * 0.22} reduce={reduce} />
            ))}
          </div>
        </div>
        {many && (
          <div className="flex items-center gap-3">
            <button type="button" onClick={() => go(-1)} aria-label="Previous banners" className="inline-flex size-8 items-center justify-center rounded-full bg-brand-900 text-white transition-colors hover:bg-gold-500 hover:text-brand-950">
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <span aria-hidden className="h-1 flex-1 overflow-hidden rounded-full bg-brand-900/15">
              <span ref={bar} className="block h-full w-0 rounded-full bg-gold-500" />
            </span>
            <button type="button" onClick={() => go(1)} aria-label="Next banners" className="inline-flex size-8 items-center justify-center rounded-full bg-brand-900 text-white transition-colors hover:bg-gold-500 hover:text-brand-950">
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </div>
        )}
      </div>

      {/* Phones and tablets: a swipeable row */}
      <div className="lg:hidden">
        <RailHeader />
        <ul aria-label="Library promos" className="no-scrollbar -mx-4 mt-4 flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain scroll-pl-4 px-4 pb-1 sm:-mx-6 sm:scroll-pl-6 sm:px-6">
          {ads.map((ad) => (
            <li key={ad.id} className="w-[78%] max-w-[22rem] shrink-0 snap-start" style={{ aspectRatio: "400 / 660" }}>
              <LibraryAdCard ad={ad} sizes="(min-width:640px) 22rem, 78vw" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
