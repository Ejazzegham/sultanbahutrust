"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight, HandHeart, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { SidebarAd } from "@/types/content";

const INTERVAL = 6000; // ms each ad stays on screen

const detailsHref = (ad: SidebarAd) => ad.href ?? `/projects/${ad.projectSlug}`;
const donateHref = (ad: SidebarAd) =>
  ad.href ? `/donate?appeal=${ad.href.split("/").pop()}` : `/donate?project=${ad.projectSlug}`;

/**
 * A live ad slot: shows each ad's full image, cross-fades to the next one every few seconds,
 * with story-style progress bars. Pauses on hover/focus. No funding figures are shown.
 */
export function AdRotator({ ads, sizes, className }: { ads: SidebarAd[]; sizes: string; className?: string }) {
  const [index, setIndex] = useState(0);
  const many = ads.length > 1;
  const paused = useRef(false);
  const elapsed = useRef(0);
  const bar = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!many || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(now - last, 100); // a hidden tab must not skip ahead
      last = now;
      if (!paused.current) elapsed.current += dt;
      if (elapsed.current >= INTERVAL) {
        elapsed.current = 0;
        setIndex((n) => (n + 1) % ads.length);
      }
      if (bar.current) bar.current.style.width = `${(elapsed.current / INTERVAL) * 100}%`;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [many, ads.length]);

  const go = (n: number) => {
    elapsed.current = 0;
    setIndex((n + ads.length) % ads.length);
  };

  return (
    <div
      className={cn("group/ad", className)}
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
    >
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl border border-line bg-white shadow-card">
        {ads.map((ad, i) => (
          <div
            key={ad.id}
            aria-hidden={i !== index}
            className={cn("absolute inset-0 transition-opacity duration-700 ease-in-out", i === index ? "opacity-100" : "pointer-events-none opacity-0")}
          >
            <Link href={detailsHref(ad)} tabIndex={i === index ? 0 : -1} aria-label={`${ad.title}: view details`} className="absolute inset-0">
              {ad.imageUrl ? (
                <Image src={ad.imageUrl} alt={ad.imageAlt ?? ad.title} fill sizes={sizes} priority={i === 0} className="object-contain" />
              ) : (
                <span className="flex size-full items-center justify-center bg-gradient-to-br from-brand-100 via-brand-50 to-gold-100 text-brand-700/50">
                  <ImageIcon className="size-10" aria-hidden />
                </span>
              )}
            </Link>
          </div>
        ))}

        <span className="pointer-events-none absolute left-3 top-4 z-10 rounded-full bg-brand-950/80 px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider text-white backdrop-blur">
          Featured
        </span>

        {many && (
          <>
            <ul aria-hidden className="pointer-events-none absolute inset-x-3 top-2 z-10 flex gap-1.5">
              {ads.map((ad, i) => (
                <li key={ad.id} className="h-1 flex-1 overflow-hidden rounded-full bg-brand-950/20">
                  <span ref={i === index ? bar : undefined} className="block h-full rounded-full bg-gold-500" style={{ width: i < index ? "100%" : "0%" }} />
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous project" className="absolute left-2 top-1/2 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-900 opacity-0 shadow transition-opacity focus-visible:opacity-100 group-hover/ad:opacity-100">
              <ChevronLeft className="size-5" aria-hidden />
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next project" className="absolute right-2 top-1/2 z-10 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-brand-900 opacity-0 shadow transition-opacity focus-visible:opacity-100 group-hover/ad:opacity-100">
              <ChevronRight className="size-5" aria-hidden />
            </button>
          </>
        )}
      </div>

      {/* Title + button, stacked in one cell so the box never changes height between ads */}
      <div className="mt-3 grid" aria-live="off">
        {ads.map((ad, i) => (
          <div key={ad.id} aria-hidden={i !== index} className={cn("col-start-1 row-start-1 space-y-3 transition-opacity duration-700", i === index ? "opacity-100" : "pointer-events-none opacity-0")}>
            <h3 className="line-clamp-2 text-center font-serif text-lg font-semibold leading-snug text-brand-900">{ad.title}</h3>
            <Button asChild size="sm" className="w-full">
              <Link href={donateHref(ad)} tabIndex={i === index ? 0 : -1}>
                <HandHeart aria-hidden /> Donate Now
              </Link>
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
