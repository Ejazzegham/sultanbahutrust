"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight, MapPin } from "lucide-react";
import { MediaImage } from "@/components/common/media-image";
import { RichText } from "@/components/common/rich-text";
import { cn } from "@/lib/utils";

export interface FeaturedSlide {
  slug: string;
  title: string;
  location: string;
  description: string;
  imageUrl?: string;
  category: string;
  statusLabel: string;
  canDonate: boolean;
  raised: string;
  target: string;
  pct: number;
}

/** Time each featured project stays on screen before the next one slides in. */
const INTERVAL_MS = 5000;

const arches = (
  <svg aria-hidden viewBox="0 0 120 120" width="180" height="180" fill="none" stroke="#e0c883" strokeWidth="1.4" opacity=".6">
    <path d="M20 110V60a40 40 0 0 1 80 0v50M36 110V64a24 24 0 0 1 48 0v46M60 6v14M52 13h16M8 110h104" />
  </svg>
);

/**
 * "Featured campaign" card from the Editorial Showcase layout. One featured project is shown as a static card;
 * several rotate automatically every 5 seconds (paused on hover, focus or when the visitor prefers reduced motion).
 */
export function FeaturedShowcase({ slides }: { slides: FeaturedSlide[] }) {
  const n = slides.length;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduced = useSyncExternalStore(
    (notify) => {
      const q = window.matchMedia("(prefers-reduced-motion: reduce)");
      q.addEventListener("change", notify);
      return () => q.removeEventListener("change", notify);
    },
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  const running = n > 1 && !paused && !reduced;
  useEffect(() => {
    if (!running) return;
    const t = setTimeout(() => setIndex((i) => (i + 1) % n), INTERVAL_MS);
    return () => clearTimeout(t);
  }, [running, index, n]);

  if (n === 0) return null;
  const go = (i: number) => setIndex(((i % n) + n) % n);

  return (
    <section
      aria-roledescription={n > 1 ? "carousel" : undefined}
      aria-label="Featured projects"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative overflow-hidden rounded-[1.6rem] border border-[#eadfba] bg-white shadow-[0_30px_70px_-20px_rgba(3,40,26,.35)]">
        {/* every slide sits in the same grid cell, so the card keeps the height of the tallest one */}
        <div className="grid" aria-live={running ? "off" : "polite"}>
          {slides.map((s, i) => {
            const active = i === index;
            return (
              <article
                key={s.slug}
                inert={!active}
                aria-hidden={!active}
                aria-roledescription={n > 1 ? "slide" : undefined}
                aria-label={n > 1 ? `${i + 1} of ${n}` : undefined}
                className={cn(
                  "col-start-1 row-start-1 flex flex-col transition-all duration-700 ease-out lg:flex-row",
                  active ? "translate-x-0 opacity-100" : "pointer-events-none translate-x-6 opacity-0",
                )}
              >
                <div className="relative min-h-[16rem] flex-1 basis-[46%] overflow-hidden bg-[linear-gradient(145deg,#0f6b43,#03281a)] lg:min-h-[22rem]">
                  {s.imageUrl ? (
                    <>
                      <MediaImage src={s.imageUrl} alt={s.title} sizes="(min-width:1024px) 45vw, 100vw" priority={i === 0} />
                      <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-950/55 via-transparent to-transparent" />
                    </>
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">{arches}</div>
                  )}
                  <span className="absolute left-5 top-5 rounded-full bg-gradient-to-br from-gold-300 to-gold-500 px-3 py-1.5 text-xs font-bold text-brand-950 shadow-lift">
                    Featured campaign
                  </span>
                </div>
                <div className="flex flex-1 basis-[54%] flex-col justify-center gap-3.5 p-6 sm:p-10">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-[.14em] text-[#8a6a1e]">{s.category}</span>
                    <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-brand-800">{s.statusLabel}</span>
                  </div>
                  <h2 dir="auto" className="ed-serif text-3xl leading-[1.15] text-brand-950 sm:text-4xl">
                    <RichText text={s.title} />
                  </h2>
                  <p className="flex items-center gap-1.5 text-sm text-muted">
                    <MapPin className="size-3.5" aria-hidden /> {s.location}
                  </p>
                  <p dir="auto" className="line-clamp-4 leading-relaxed text-[#33463a]">
                    <RichText text={s.description} />
                  </p>
                  <div>
                    <div className="h-1.5 overflow-hidden rounded-full bg-[rgba(120,140,125,.3)]" role="progressbar" aria-label={`${s.title} funding`} aria-valuenow={s.pct} aria-valuemin={0} aria-valuemax={100}>
                      <div className="h-full rounded-full bg-gradient-to-r from-gold-500 to-gold-400" style={{ width: `${s.pct}%` }} />
                    </div>
                    <div className="mt-2 flex justify-between text-sm">
                      <strong>{s.raised} raised</strong>
                      <span className="text-muted">{s.pct}% of {s.target}</span>
                    </div>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-3">
                    {s.canDonate && (
                      <Link href={`/donate?project=${s.slug}`} className="inline-flex min-h-11 items-center rounded-full bg-brand-700 px-6 text-sm font-semibold text-white transition hover:bg-brand-800">
                        Donate to this project
                      </Link>
                    )}
                    <Link href={`/projects/${s.slug}`} className="inline-flex min-h-11 items-center rounded-full border border-[#bfcfc4] px-6 text-sm font-semibold text-brand-800 transition hover:bg-brand-50">
                      View details
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {n > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4">
          <button type="button" onClick={() => go(index - 1)} aria-label="Previous featured project" className="grid size-10 place-items-center rounded-full border border-line bg-white text-brand-800 shadow-card transition hover:bg-brand-50">
            <ChevronLeft className="size-5" aria-hidden />
          </button>
          <div className="flex items-center gap-2" role="group" aria-label="Choose featured project">
            {slides.map((s, i) => (
              <button
                key={s.slug}
                type="button"
                onClick={() => go(i)}
                aria-label={`Show ${s.title}`}
                aria-current={i === index ? "true" : undefined}
                className={cn("relative h-2 overflow-hidden rounded-full bg-brand-100 transition-all", i === index ? "w-10" : "w-2.5 hover:bg-gold-400")}
              >
                {i === index && (
                  <span
                    key={`${index}-${running}`}
                    aria-hidden
                    className={cn("absolute inset-0 rounded-full bg-gold-500", running && "slide-timer")}
                    style={running ? undefined : { transform: "scaleX(1)" }}
                  />
                )}
              </button>
            ))}
          </div>
          <button type="button" onClick={() => go(index + 1)} aria-label="Next featured project" className="grid size-10 place-items-center rounded-full border border-line bg-white text-brand-800 shadow-card transition hover:bg-brand-50">
            <ChevronRight className="size-5" aria-hidden />
          </button>
        </div>
      )}
    </section>
  );
}
